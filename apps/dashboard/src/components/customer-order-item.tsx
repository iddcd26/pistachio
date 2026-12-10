import { PistachioIcon } from "@/components/pistachio-icon";
import type { CustomerOrder } from "@/lib/types";
import { CalendarDays, PackageCheck, ReceiptText } from "lucide-react";

const statusStyles: Record<
  CustomerOrder["status"],
  { label: string; className: string; dotClassName: string }
> = {
  pending: {
    label: "در انتظار بررسی",
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dotClassName: "bg-amber-500",
  },
  processing: {
    label: "در حال پردازش",
    className: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
    dotClassName: "bg-blue-500",
  },
  completed: {
    label: "تکمیل‌شده",
    className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dotClassName: "bg-emerald-500",
  },
  cancelled: {
    label: "لغوشده",
    className: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    dotClassName: "bg-rose-500",
  },
};

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
});

export function CustomerOrderItem({
  order,
}: {
  order: CustomerOrder;
}) {
  const status = statusStyles[order.status];
  const total = order.items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );

  return (
    <article
      dir="rtl"
      className="flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-border/70 bg-card text-card-foreground shadow-lg"
    >
      <div className="h-1 shrink-0 bg-linear-to-l from-primary/70 via-secondary to-transparent" />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
              <PackageCheck
                className="size-5"
                strokeWidth={1.7}
                aria-hidden="true"
              />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                سفارش شما
              </p>
              <h3 className="mt-1 text-base font-extrabold tracking-tight">
                سفارش شماره {order.id.toLocaleString("fa-IR")}
              </h3>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${status.className}`}
          >
            <span
              className={`size-1.5 rounded-full ${status.dotClassName}`}
              aria-hidden="true"
            />
            {status.label}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
          <CalendarDays className="size-4" aria-hidden="true" />
          <span>تاریخ ثبت:</span>
          <time dateTime={order.createdAt}>
            {dateFormatter.format(new Date(order.createdAt))}
          </time>
        </div>

        <div className="mt-5 rounded-2xl border border-border/50 bg-muted/40 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
            <ReceiptText className="size-4" aria-hidden="true" />
            اقلام سفارش
          </div>
          {order.items.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              این سفارش قلمی ندارد.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border/60">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-3 py-3 first:pt-1 last:pb-0"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary/70 text-secondary-foreground">
                    <PistachioIcon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="wrap-break-word text-sm font-bold">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      وزن: {item.quantity.toLocaleString("fa-IR")} کیلوگرم
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      قیمت هر کیلوگرم: {item.unitPrice.toLocaleString("fa-IR")}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold tabular-nums">
                    {(item.unitPrice * item.quantity).toLocaleString("fa-IR")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {order.note && (
          <div className="mt-4 text-xs leading-6 text-muted-foreground">
            <span className="font-bold text-foreground">یادداشت: </span>
            <span className="whitespace-pre-wrap wrap-break-word">
              {order.note}
            </span>
          </div>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-4">
            <span className="text-sm font-medium text-muted-foreground">
              جمع کل سفارش
            </span>
            <span className="text-lg font-extrabold tracking-tight tabular-nums">
              {total.toLocaleString("fa-IR")}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
