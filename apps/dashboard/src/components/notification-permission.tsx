import { Button } from "@/components/ui/button";
import { registerPushSubscription } from "@/lib/push";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type PermissionState = NotificationPermission | "unsupported";

function getPermission(): PermissionState {
  if (
    !window.isSecureContext ||
    !("Notification" in window) ||
    !("serviceWorker" in navigator) ||
    !("PushManager" in window)
  ) {
    return "unsupported";
  }
  return Notification.permission;
}

export function NotificationPermissionPrompt() {
  const [permission, setPermission] = useState(getPermission);
  const [isRequesting, setIsRequesting] = useState(false);
  const [registrationFailed, setRegistrationFailed] = useState(false);
  const [registrationAttempt, setRegistrationAttempt] = useState(0);

  useEffect(() => {
    const refreshPermission = () => setPermission(getPermission());
    window.addEventListener("focus", refreshPermission);
    return () => window.removeEventListener("focus", refreshPermission);
  }, []);

  useEffect(() => {
    if (permission !== "granted") return;

    let active = true;
    registerPushSubscription().then(
      () => {
        if (active) setRegistrationFailed(false);
      },
      () => {
        if (active) setRegistrationFailed(true);
      },
    );

    return () => {
      active = false;
    };
  }, [permission, registrationAttempt]);

  async function requestPermission() {
    if (isRequesting) return;
    setIsRequesting(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
    } catch {
      toast.error("درخواست مجوز اعلان ناموفق بود. لطفاً دوباره تلاش کنید.");
      setPermission(getPermission());
    } finally {
      setIsRequesting(false);
    }
  }

  if (permission === "granted" && !registrationFailed) return null;

  return (
    <div
      role="status"
      className="mx-4 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4 text-sm"
    >
      {permission === "granted" ? (
        <>
          <p>
            راه‌اندازی اعلان ناموفق بود. لطفاً دوباره تلاش کنید یا با پشتیبانی
            تماس بگیرید.
          </p>
          <Button
            type="button"
            onClick={() => {
              setRegistrationFailed(false);
              setRegistrationAttempt((attempt) => attempt + 1);
            }}
          >
            تلاش دوباره
          </Button>
        </>
      ) : permission === "default" ? (
        <>
          <p>
            برای دریافت اعلان سفارش‌های جدید، مجوز اعلان مرورگر را فعال کنید.
          </p>
          <Button
            type="button"
            onClick={requestPermission}
            disabled={isRequesting}
            aria-busy={isRequesting}
          >
            فعال‌سازی مجوز اعلان
          </Button>
        </>
      ) : permission === "denied" ? (
        <p>
          اعلان‌ها در مرورگر مسدود هستند. برای فعال‌سازی، مجوز اعلان این سایت را
          در تنظیمات مرورگر تغییر دهید.
        </p>
      ) : (
        <p>
          اعلان‌ها در این مرورگر یا اتصال در دسترس نیستند. از مرورگر
          پشتیبانی‌شده و اتصال امن (HTTPS) استفاده کنید.
        </p>
      )}
    </div>
  );
}
