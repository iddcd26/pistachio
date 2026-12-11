import { apiUrl } from "@/lib/api";
import * as z from "zod";

let setupPromise: Promise<void> | undefined;

function decodePublicKey(key: string): Uint8Array<ArrayBuffer> {
  const base64 = key.replace(/-/g, "+").replace(/_/g, "/");
  const decoded = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
  return Uint8Array.from(decoded, (character) => character.charCodeAt(0));
}

async function setupPushSubscription() {
  await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`);

  const response = await fetch(`${apiUrl}/push/public-key`, {
    credentials: "include",
  });
  if (!response.ok) throw new Error("Unable to get push public key");
  const { publicKey } = z
    .object({ publicKey: z.string().regex(/^B[A-Za-z0-9_-]{86}$/) })
    .parse(await response.json());
  const applicationServerKey = decodePublicKey(publicKey);

  const registration = await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();
  if (subscription) {
    const existingKey = subscription.options.applicationServerKey;
    if (
      !existingKey ||
      new Uint8Array(existingKey).length !== applicationServerKey.length ||
      !new Uint8Array(existingKey).every(
        (byte, index) => byte === applicationServerKey[index],
      )
    ) {
      throw new Error("Existing push subscription uses a different VAPID key");
    }
  } else {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey,
    });
  }

  const saveResponse = await fetch(`${apiUrl}/push/subscriptions`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(subscription),
  });
  if (!saveResponse.ok) throw new Error("Unable to save push subscription");
}

export function registerPushSubscription() {
  setupPromise ??= setupPushSubscription().finally(() => {
    setupPromise = undefined;
  });
  return setupPromise;
}
