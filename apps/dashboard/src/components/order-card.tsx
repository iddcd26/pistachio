import { Button } from "@/components/ui/button";
import type { Order } from "@/lib/types";

const statusLabels: Record<Order["status"], string> = {
  pending: "در انتظار بررسی",
  processing: "در حال پردازش",
  completed: "تکمیل‌شده",
  cancelled: "لغوشده",
};

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function OrderCard({ order }: { order: Order }) {
  return (
    <li className="min-w-0 rounded-lg border p-4">
      <h2 className="font-semibold">
        سفارش شماره {order.id.toLocaleString("fa-IR")}
      </h2>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between gap-2">
          <dt>شماره مشتری</dt>
          <dd>
            <bdi dir="ltr">{order.customer.phoneNumber}</bdi>
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>وضعیت</dt>
          <dd>{statusLabels[order.status]}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>تاریخ ثبت</dt>
          <dd>
            <time dateTime={order.createdAt}>
              {dateFormatter.format(new Date(order.createdAt))}
            </time>
          </dd>
        </div>
      </dl>
      <Button
        type="button"
        className="mt-4 w-full"
        aria-label={`جزئیات سفارش شماره ${order.id.toLocaleString("fa-IR")}`}
      >
        جزئیات
      </Button>
    </li>
  );
}
