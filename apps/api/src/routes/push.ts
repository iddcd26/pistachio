import { zValidator } from "@hono/zod-validator";
import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import * as z from "zod";
import { db } from "../db/index.js";
import { pushSubscriptions, users } from "../db/schema.js";
import { getVapidPublicKey, isSupportedPushEndpoint } from "../lib/push-config.js";
import { adminOnly, type SessionVariables } from "../middleware/auth.js";

const pushRouter = new Hono<{ Variables: SessionVariables }>();
const base64url = /^[A-Za-z0-9_-]+$/;
const subscriptionBody = z.object({
  endpoint: z
    .string()
    .max(2048)
    .url()
    .refine(isSupportedPushEndpoint),
  keys: z.object({
    p256dh: z.string().length(87).regex(base64url).startsWith("B"),
    auth: z.string().length(22).regex(base64url),
  }),
});

pushRouter.get("/public-key", adminOnly, (c) => {
  const publicKey = getVapidPublicKey();
  if (!publicKey) {
    return c.json({ error: "Push notifications are not configured" }, 503);
  }
  return c.json({ publicKey });
});

pushRouter.post(
  "/subscriptions",
  adminOnly,
  zValidator("json", subscriptionBody, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid push subscription" }, 400);
    }
  }),
  async (c) => {
    const adminId = Number(c.get("session").sub);
    const [admin] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.id, adminId), eq(users.role, "admin")))
      .limit(1);
    if (!admin) return c.json({ error: "Unauthorized" }, 401);

    const { endpoint, keys } = c.req.valid("json");
    await db
      .insert(pushSubscriptions)
      .values({ endpoint, adminId, p256dh: keys.p256dh, auth: keys.auth })
      .onConflictDoUpdate({
        target: pushSubscriptions.endpoint,
        set: { adminId, p256dh: keys.p256dh, auth: keys.auth },
      });

    return c.json({ success: true });
  },
);

export default pushRouter;
