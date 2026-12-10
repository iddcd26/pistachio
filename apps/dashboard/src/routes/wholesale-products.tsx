import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { WholesaleProductCard } from "@/components/wholesale-product-card";
import { WholesaleProductForm } from "@/components/wholesale-product-form";
import type { WholesaleProduct } from "@/lib/types";
import { useLoaderData } from "react-router";

function WholesaleProducts() {
  const products = useLoaderData<WholesaleProduct[]>();

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 pt-0">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">محصولات عمده</h1>
        <Dialog>
          <DialogTrigger render={<Button type="button" />}>
            ایجاد محصول عمده
          </DialogTrigger>
          <DialogContent
            dir="rtl"
            className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
          >
            <DialogHeader className="pe-8">
              <DialogTitle>ایجاد محصول عمده</DialogTitle>
              <DialogDescription>
                اطلاعات محصول عمده را وارد کنید.
              </DialogDescription>
            </DialogHeader>
            <WholesaleProductForm />
          </DialogContent>
        </Dialog>
      </div>
      {products.length === 0 ? (
        <p>محصولی یافت نشد.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <WholesaleProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}
    </main>
  );
}

export default WholesaleProducts;
