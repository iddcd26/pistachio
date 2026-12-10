import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { WholesaleProductCard } from "@/components/wholesale-product-card";
import { WholesaleProductForm } from "@/components/wholesale-product-form";
import type { WholesaleProduct } from "@/lib/types";
import { Fragment } from "react";
import { useLoaderData, useSearchParams } from "react-router";

function WholesaleProducts() {
  const { products, page, totalPages } = useLoaderData<{
    products: WholesaleProduct[];
    page: number;
    totalPages: number;
  }>();
  const [searchParams] = useSearchParams();
  const visiblePages = Array.from(
    new Set([1, page - 1, page, page + 1, totalPages]),
  )
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);

  function pageLink(target: number) {
    const params = new URLSearchParams(searchParams);
    if (target === 1) params.delete("page");
    else params.set("page", String(target));
    const search = params.toString();
    return search ? `?${search}` : ".";
  }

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
      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            {page > 1 && (
              <PaginationItem>
                <PaginationPrevious to={pageLink(page - 1)} />
              </PaginationItem>
            )}
            {visiblePages.map((value, index) => (
              <Fragment key={value}>
                {index > 0 && value - visiblePages[index - 1] > 1 && (
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}
                <PaginationItem>
                  <PaginationLink
                    to={pageLink(value)}
                    isActive={value === page}
                    aria-label={`صفحه ${value.toLocaleString("fa-IR")}`}
                  >
                    {value.toLocaleString("fa-IR")}
                  </PaginationLink>
                </PaginationItem>
              </Fragment>
            ))}
            {page < totalPages && (
              <PaginationItem>
                <PaginationNext to={pageLink(page + 1)} />
              </PaginationItem>
            )}
          </PaginationContent>
        </Pagination>
      )}
    </main>
  );
}

export default WholesaleProducts;
