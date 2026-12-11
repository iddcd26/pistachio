import { and, eq } from "drizzle-orm";
import { sendNotification, WebPushError } from "web-push";
import { db } from "../db/index.js";
import { pushSubscriptions, users } from "../db/schema.js";
import { getVapidPublicKey, isSupportedPushEndpoint } from "./push-config.js";

export async function notifyAdminsOfNewOrder(orderId: number) {
  try {
    const publicKey = getVapidPublicKey();
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    const subject = process.env.VAPID_SUBJECT;
    if (
      !publicKey ||
      !privateKey ||
      !subject ||
      !URL.canParse(subject) ||
      !["https:", "mailto:"].includes(new URL(subject).protocol)
    ) {
      console.error("Push notification configuration is incomplete or invalid");
      return;
    }

    const subscriptions = await db
      .select({ subscription: pushSubscriptions })
      .from(pushSubscriptions)
      .innerJoin(users, eq(pushSubscriptions.adminId, users.id))
      .where(eq(users.role, "admin"));

    for (let i = 0; i < subscriptions.length; i += 10) {
      await Promise.all(
        subscriptions.slice(i, i + 10).map(async ({ subscription }) => {
          if (!isSupportedPushEndpoint(subscription.endpoint)) {
            console.error("Skipping unsupported push service endpoint");
            return;
          }

          try {
            await sendNotification(
              {
                endpoint: subscription.endpoint,
                keys: { p256dh: subscription.p256dh, auth: subscription.auth },
              },
              JSON.stringify({ orderId }),
              {
                vapidDetails: { subject, publicKey, privateKey },
                TTL: 24 * 60 * 60,
                timeout: 10_000,
              },
            );
          } catch (error) {
            if (
              error instanceof WebPushError &&
              (error.statusCode === 404 || error.statusCode === 410)
            ) {
              try {
                await db
                  .delete(pushSubscriptions)
                  .where(
                    and(
                      eq(pushSubscriptions.endpoint, subscription.endpoint),
                      eq(pushSubscriptions.adminId, subscription.adminId),
                      eq(pushSubscriptions.p256dh, subscription.p256dh),
                      eq(pushSubscriptions.auth, subscription.auth),
                    ),
                  );
              } catch {
                console.error("Failed to remove expired push subscription");
              }
            } else {
              console.error(
                "Failed to send order push notification",
                error instanceof WebPushError ? `(${error.statusCode})` : "",
              );
            }
          }
        }),
      );
    }
  } catch {
    console.error("Failed to process order push notifications");
  }
}
