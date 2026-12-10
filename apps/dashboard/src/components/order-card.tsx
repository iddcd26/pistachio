import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { transitionOrder } from "@/lib/api";
import type { Order } from "@/lib/types";
import { useRef, useState } from "react";
import { useRevalidator } from "react-router";
import { toast } from "sonner";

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
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<"next" | "cancel" | null>(
    null,
  );
  const isSubmitting = useRef(false);
  const revalidator = useRevalidator();

  async function updateStatus(action: "next" | "cancel") {
    if (isSubmitting.current) return;

    isSubmitting.current = true;
    setPendingAction(action);
    try {
      const response = await transitionOrder(order.id, action);
      if (!response.ok) {
        toast.error(
          response.status === 401
            ? "نشست شما منقضی شده است. لطفاً دوباره وارد شوید."
            : response.status === 403
              ? "شما دسترسی تغییر وضعیت سفارش را ندارید."
              : response.status === 404
                ? "سفارش مورد نظر یافت نشد."
                : response.status === 409
                  ? "وضعیت سفارش تغییر کرده است. اطلاعات به‌روز می‌شود."
                  : "تغییر وضعیت سفارش ناموفق بود. لطفاً دوباره تلاش کنید.",
        );
        if (response.status === 404 || response.status === 409) {
          await revalidator.revalidate();
        }
        return;
      }

      toast.success(
        action === "cancel" ? "سفارش لغو شد." : "وضعیت سفارش به‌روز شد.",
      );
      await revalidator.revalidate();
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      isSubmitting.current = false;
      setPendingAction(null);
    }
  }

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
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          if (!isSubmitting.current) setIsDialogOpen(open);
        }}
      >
        <DialogTrigger
          render={
            <Button
              type="button"
              className="mt-4 w-full"
              aria-label={`جزئیات سفارش شماره ${order.id.toLocaleString("fa-IR")}`}
            />
          }
        >
          جزئیات
        </DialogTrigger>
        <DialogContent
          dir="rtl"
          showCloseButton={!pendingAction}
          className="max-h-[90vh] overflow-y-auto scrollbar-none sm:max-w-lg [&::-webkit-scrollbar]:hidden"
        >
          <DialogHeader className="pe-8">
            <DialogTitle>
              سفارش شماره {order.id.toLocaleString("fa-IR")}
            </DialogTitle>
            <DialogDescription>جزئیات سفارش و اقلام آن</DialogDescription>
          </DialogHeader>
          <dl className="space-y-2">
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
          <section className="space-y-2">
            <h3 className="font-semibold">یادداشت سفارش</h3>
            <Textarea aria-label="یادداشت سفارش" value={order.note} readOnly />
          </section>
          <section className="space-y-3">
            <h3 className="font-semibold">اقلام سفارش</h3>
            {order.items.length === 0 ? (
              <p>این سفارش قلمی ندارد.</p>
            ) : (
              <ul className="space-y-3">
                {order.items.map((item) => (
                  <li key={item.id} className="rounded-lg border p-3">
                    <h4 className="font-medium">{item.title}</h4>
                    <dl className="mt-2 space-y-1">
                      <div className="flex justify-between gap-2">
                        <dt>تعداد</dt>
                        <dd>{item.quantity.toLocaleString("fa-IR")}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt>قیمت واحد</dt>
                        <dd>{item.unitPrice.toLocaleString("fa-IR")}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt>جمع قلم</dt>
                        <dd>
                          {(item.unitPrice * item.quantity).toLocaleString(
                            "fa-IR",
                          )}
                        </dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            )}
            <p className="flex justify-between gap-2 text-lg font-semibold">
              <span>جمع کل</span>
              <span>
                {order.items
                  .reduce(
                    (total, item) => total + item.unitPrice * item.quantity,
                    0,
                  )
                  .toLocaleString("fa-IR")}
              </span>
            </p>
          </section>
          {(order.status === "pending" || order.status === "processing") && (
            <DialogFooter className="flex-row">
              {order.status === "pending" && (
                <Button
                  type="button"
                  variant="destructive"
                  className="flex-1"
                  disabled={pendingAction !== null}
                  aria-busy={pendingAction === "cancel"}
                  onClick={() => void updateStatus("cancel")}
                >
                  لغو سفارش
                  {pendingAction === "cancel" && (
                    <Spinner data-icon="inline-end" aria-hidden="true" />
                  )}
                </Button>
              )}
              <Button
                type="button"
                className="flex-1"
                disabled={pendingAction !== null}
                aria-busy={pendingAction === "next"}
                onClick={() => void updateStatus("next")}
              >
                {order.status === "pending" ? "شروع پردازش" : "تکمیل سفارش"}
                {pendingAction === "next" && (
                  <Spinner data-icon="inline-end" aria-hidden="true" />
                )}
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </li>
  );
}
