self.addEventListener("push", (event) => {
  let orderId;
  try {
    const payload = event.data?.json();
    if (Number.isSafeInteger(payload?.orderId) && payload.orderId > 0) {
      orderId = payload.orderId;
    }
  } catch {
    // Older push messages may not contain JSON.
  }

  event.waitUntil(
    self.registration.showNotification("سفارش جدید", {
      body: orderId
        ? `سفارش شماره ${new Intl.NumberFormat("fa-IR").format(orderId)} ثبت شد. برای بررسی به بخش سفارش‌ها مراجعه کنید.`
        : "یک سفارش جدید ثبت شده است. برای بررسی به بخش سفارش‌ها مراجعه کنید.",
      dir: "rtl",
      lang: "fa",
    }),
  );
});
