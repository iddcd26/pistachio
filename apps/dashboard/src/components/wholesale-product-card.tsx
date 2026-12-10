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
import { Spinner } from "@/components/ui/spinner";
import { WholesaleProductForm } from "@/components/wholesale-product-form";
import { apiUrl, deleteWholesaleProduct } from "@/lib/api";
import type { WholesaleProduct } from "@/lib/types";
import { useRef, useState } from "react";
import { useRevalidator } from "react-router";
import { toast } from "sonner";

export function WholesaleProductCard({
  product,
}: {
  product: WholesaleProduct;
}) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const deletePending = useRef(false);
  const revalidator = useRevalidator();

  async function deleteProduct() {
    if (deletePending.current) return;

    deletePending.current = true;
    setIsDeleting(true);
    try {
      const response = await deleteWholesaleProduct(product.id);
      if (!response.ok) {
        toast.error(
          response.status === 401
            ? "نشست شما منقضی شده است. لطفاً دوباره وارد شوید."
            : response.status === 403
              ? "شما دسترسی حذف محصول را ندارید."
              : response.status === 404
                ? "محصول مورد نظر یافت نشد."
                : "حذف محصول ناموفق بود. لطفاً دوباره تلاش کنید.",
        );
        return;
      }

      setIsDeleteDialogOpen(false);
      toast.success("محصول عمده حذف شد.");
      await revalidator.revalidate();
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      deletePending.current = false;
      setIsDeleting(false);
    }
  }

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
      <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
        <Dialog>
          <DialogTrigger
            render={
              <Button
                type="button"
                className="h-auto min-h-8 w-full whitespace-normal"
                aria-label={`ویرایش ${product.title}`}
                disabled={isDeleting}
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
        <Dialog
          open={isDeleteDialogOpen}
          onOpenChange={(open) => {
            if (!isDeleting) setIsDeleteDialogOpen(open);
          }}
        >
          <DialogTrigger
            render={
              <Button
                type="button"
                variant="destructive"
                className="h-auto min-h-8 w-full whitespace-normal"
                aria-label={`حذف ${product.title}`}
                disabled={isDeleting}
              />
            }
          >
            حذف محصول
          </DialogTrigger>
          <DialogContent dir="rtl" showCloseButton={!isDeleting}>
            <DialogHeader className="pe-8">
              <DialogTitle>حذف محصول عمده</DialogTitle>
              <DialogDescription>
                آیا از حذف «{product.title}» مطمئن هستید؟ این کار قابل بازگشت
                نیست.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose
                render={
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isDeleting}
                  />
                }
              >
                انصراف
              </DialogClose>
              <Button
                type="button"
                variant="destructive"
                disabled={isDeleting}
                aria-busy={isDeleting}
                onClick={deleteProduct}
              >
                حذف محصول
                {isDeleting && (
                  <Spinner data-icon="inline-end" aria-hidden="true" />
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </li>
  );
}
