import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { updateProductInStock } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useState } from "react";
import { useRevalidator } from "react-router";
import { toast } from "sonner";

export function ProductCard({ product }: { product: Product }) {
  const [isPending, setIsPending] = useState(false);
  const revalidator = useRevalidator();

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
        <Button
          type="button"
          variant="outline"
          className="h-auto min-h-8 whitespace-normal"
          aria-label={`به‌روزرسانی قیمت ${product.title}`}
        >
          به‌روزرسانی قیمت
        </Button>
      </div>
    </li>
  );
}
