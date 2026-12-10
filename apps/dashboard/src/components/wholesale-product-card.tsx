import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { WholesaleProductForm } from "@/components/wholesale-product-form";
import { apiUrl } from "@/lib/api";
import type { WholesaleProduct } from "@/lib/types";

export function WholesaleProductCard({
  product,
}: {
  product: WholesaleProduct;
}) {
  return (
    <li className="flex min-w-0 flex-col rounded-lg border p-4">
      <div className="aspect-video overflow-hidden rounded-md bg-muted">
        {product.image && (
          <img
            src={`${apiUrl}${product.image}`}
            alt={product.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        )}
      </div>
      <h2 className="mt-3 wrap-break-word font-semibold">{product.title}</h2>
      <p className="mt-2 line-clamp-3 whitespace-pre-wrap wrap-break-word text-sm text-muted-foreground">
        {product.description}
      </p>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between gap-2">
          <dt>قیمت هر کیلوگرم</dt>
          <dd className="text-base font-semibold">
            {product.price.toLocaleString("fa-IR")}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>مقدار (کیلوگرم)</dt>
          <dd className="text-base font-semibold">
            {product.amount.toLocaleString("fa-IR")}
          </dd>
        </div>
      </dl>
      <div className="mt-auto pt-4">
        <Dialog>
          <DialogTrigger
            render={
              <Button
                type="button"
                className="w-full"
                aria-label={`ویرایش ${product.title}`}
              />
            }
          >
            ویرایش محصول
          </DialogTrigger>
          <DialogContent
            dir="rtl"
            className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
          >
            <DialogHeader className="pe-8">
              <DialogTitle>ویرایش محصول عمده</DialogTitle>
              <DialogDescription>
                اطلاعات محصول عمده را ویرایش کنید.
              </DialogDescription>
            </DialogHeader>
            <WholesaleProductForm product={product} />
          </DialogContent>
        </Dialog>
      </div>
    </li>
  );
}
