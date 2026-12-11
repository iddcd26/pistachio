import { OrderCard } from "@/components/order-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import type { Order } from "@/lib/types";
import { Fragment, type SubmitEvent } from "react";
import { useLoaderData, useSearchParams } from "react-router";
import { toast } from "sonner";

function Orders() {
  const { orders, page, totalPages, orderId } = useLoaderData<{
    orders: Order[];
    page: number;
    totalPages: number;
    orderId?: number;
  }>();
  const [searchParams, setSearchParams] = useSearchParams();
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

  function handleSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(
      new FormData(event.currentTarget).get("orderId") ?? "",
    );
    if (value && !Number.isSafeInteger(Number(value))) {
      toast.error("شماره سفارش واردشده بیش از حد بزرگ است.");
      return;
    }
    const params = new URLSearchParams(searchParams);
    params.delete("page");
    if (value) params.set("orderId", value);
    else params.delete("orderId");
    setSearchParams(params);
  }

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 pt-0">
      <h1 className="text-2xl font-semibold">سفارش‌ها</h1>
      <form
        key={orderId ?? "all"}
        onSubmit={handleSearch}
        className="flex flex-wrap items-end gap-2"
      >
        <div className="grid w-full gap-2 sm:w-64">
          <Label htmlFor="order-search">جستجو با شماره سفارش</Label>
          <Input
            id="order-search"
            name="orderId"
            type="text"
            inputMode="numeric"
            dir="ltr"
            className="text-right"
            defaultValue={orderId?.toString() ?? ""}
            pattern="[1-9][0-9]*"
            title="شماره سفارش معتبر وارد کنید."
            onChange={(event) => {
              event.currentTarget.value = event.currentTarget.value.replace(
                /[۰-۹٠-٩]/g,
                (digit) => String(digit.charCodeAt(0) % 16),
              );
            }}
          />
        </div>
        <Button type="submit">جستجو</Button>
        {orderId !== undefined && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const params = new URLSearchParams(searchParams);
              params.delete("orderId");
              params.delete("page");
              setSearchParams(params);
            }}
          >
            پاک کردن جستجو
          </Button>
        )}
      </form>
      {orders.length === 0 ? (
        <p>سفارشی یافت نشد.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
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

export default Orders;
