import { OrderCard } from "@/components/order-card";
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
import { Fragment } from "react";
import { useLoaderData, useSearchParams } from "react-router";

function Orders() {
  const { orders, page, totalPages } = useLoaderData<{
    orders: Order[];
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
      <h1 className="text-2xl font-semibold">سفارش‌ها</h1>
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
