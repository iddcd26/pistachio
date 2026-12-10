import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { updateProductInStock, updateProductPrice } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useId, useState, type SubmitEvent } from "react";
import { useRevalidator } from "react-router";
import { toast } from "sonner";

export function ProductCard({ product }: { product: Product }) {
  const [isPending, setIsPending] = useState(false);
  const [isPricePending, setIsPricePending] = useState(false);
  const [isPriceDialogOpen, setIsPriceDialogOpen] = useState(false);
  const [price, setPrice] = useState(String(product.price));
  const priceInputId = useId();
  const priceErrorId = useId();
  const revalidator = useRevalidator();
  const isPriceValid = price !== "" && Number.isSafeInteger(Number(price));

  async function toggleInStock() {
    if (isPending) return;

    setIsPending(true);
    try {
      const response = await updateProductInStock(product.id, !product.inStock);
      if (!response.ok) {
        toast.error(
          response.status === 401
            ? "نشست شما منقضی شده است. لطفاً دوباره وارد شوید."
            : response.status === 403
              ? "شما دسترسی تغییر موجودی را ندارید."
              : "تغییر موجودی ناموفق بود. لطفاً دوباره تلاش کنید.",
        );
        return;
      }

      await revalidator.revalidate();
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setIsPending(false);
    }
  }

  async function savePrice(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPricePending || !isPriceValid) return;

    setIsPricePending(true);
    try {
      const response = await updateProductPrice(product.id, Number(price));
      if (!response.ok) {
        toast.error(
          response.status === 401
            ? "نشست شما منقضی شده است. لطفاً دوباره وارد شوید."
            : response.status === 403
              ? "شما دسترسی تغییر قیمت را ندارید."
              : "تغییر قیمت ناموفق بود. لطفاً دوباره تلاش کنید.",
        );
        return;
      }

      await revalidator.revalidate();
      setIsPriceDialogOpen(false);
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setIsPricePending(false);
    }
  }

  return (
    <li className="min-w-0 rounded-lg border p-4">
      <h2 className="wrap-break-word font-semibold">{product.title}</h2>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between gap-2">
          <dt>قیمت</dt>
          <dd>{product.price.toLocaleString("fa-IR")}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>وضعیت موجودی</dt>
          <dd>{product.inStock ? "موجود" : "ناموجود"}</dd>
        </div>
      </dl>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant={product.inStock ? "destructive" : "default"}
          className="h-auto min-h-8 whitespace-normal"
          aria-label={`${product.inStock ? "ناموجود کردن" : "موجود کردن"} ${product.title}`}
          aria-busy={isPending}
          disabled={isPending}
          onClick={toggleInStock}
        >
          {product.inStock ? "ناموجود کردن" : "موجود کردن"}
          {isPending && <Spinner data-icon="inline-end" aria-hidden="true" />}
        </Button>
        <Dialog
          open={isPriceDialogOpen}
          onOpenChange={(open) => {
            if (isPricePending) return;
            if (open) setPrice(String(product.price));
            setIsPriceDialogOpen(open);
          }}
        >
          <DialogTrigger
            render={
              <Button
                type="button"
                variant="outline"
                className="h-auto min-h-8 whitespace-normal"
                aria-label={`به‌روزرسانی قیمت ${product.title}`}
              />
            }
          >
            به‌روزرسانی قیمت
          </DialogTrigger>
          <DialogContent dir="rtl" showCloseButton={!isPricePending}>
            <DialogHeader className="pe-8">
              <DialogTitle>به‌روزرسانی قیمت {product.title}</DialogTitle>
              <DialogDescription>قیمت جدید را وارد کنید.</DialogDescription>
            </DialogHeader>
            <form className="grid gap-4" onSubmit={savePrice}>
              <div className="grid gap-2">
                <Label htmlFor={priceInputId}>قیمت</Label>
                <Input
                  id={priceInputId}
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  className="text-right"
                  value={price ? BigInt(price).toLocaleString("en-US") : ""}
                  onChange={(event) =>
                    setPrice(event.target.value.replace(/[^0-9]/g, ""))
                  }
                  disabled={isPricePending}
                  aria-invalid={price !== "" && !isPriceValid}
                  aria-describedby={
                    price !== "" && !isPriceValid ? priceErrorId : undefined
                  }
                />
                {price !== "" && !isPriceValid && (
                  <p id={priceErrorId} className="text-sm text-destructive">
                    قیمت واردشده بیش از حد بزرگ است.
                  </p>
                )}
              </div>
              <DialogFooter>
                <DialogClose
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isPricePending}
                    />
                  }
                >
                  انصراف
                </DialogClose>
                <Button
                  type="submit"
                  disabled={isPricePending || !isPriceValid}
                  aria-busy={isPricePending}
                >
                  ذخیره تغییرات
                  {isPricePending && (
                    <Spinner data-icon="inline-end" aria-hidden="true" />
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </li>
  );
}
