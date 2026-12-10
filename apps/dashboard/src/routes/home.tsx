import { CustomerOrderItem } from "@/components/customer-order-item";
import { PistachioIcon } from "@/components/pistachio-icon";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Spinner } from "@/components/ui/spinner";
import { logout } from "@/lib/api";
import type { customerLoader } from "@/routes/loaders";
import { ClipboardList, LogOut, Sparkles } from "lucide-react";
import { Fragment, useState } from "react";
import { useLoaderData, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";

function Home() {
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { orders, total, page, totalPages } =
    useLoaderData<typeof customerLoader>();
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

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      const response = await logout();
      if (response.ok || response.status === 401) {
        navigate("/login", { replace: true });
      } else {
        toast.error("خروج ناموفق بود. لطفاً دوباره تلاش کنید.");
      }
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      <header dir="rtl" className="px-3 pt-3 sm:px-6 sm:pt-6">
        <nav
          aria-label="ناوبری اصلی"
          className="mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card/90 px-4 py-3 shadow-lg backdrop-blur-xl sm:rounded-3xl sm:px-6 sm:py-4"
        >
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground sm:size-12">
              <PistachioIcon className="size-5 sm:size-6" />
            </span>
            <div className="min-w-0">
              <div className="text-base font-extrabold tracking-tight text-card-foreground sm:text-lg">
                پسته عادل
              </div>
              <p
                dir="ltr"
                className="mt-0.5 text-right text-[9px] font-bold tracking-[0.2em] text-muted-foreground"
              >
                ADEL PISTACHIO
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleLogout}
            disabled={isLoggingOut}
            aria-busy={isLoggingOut}
            className="h-11 shrink-0 rounded-xl border-border/80 bg-background/60 px-4 text-xs font-bold text-muted-foreground transition-colors hover:border-primary/30 hover:bg-secondary/50 hover:text-foreground sm:px-5 sm:text-sm"
          >
            {isLoggingOut ? (
              <Spinner aria-hidden="true" />
            ) : (
              <LogOut aria-hidden="true" />
            )}
            خروج از حساب
          </Button>
        </nav>
      </header>
      <main dir="rtl" className="mx-auto max-w-7xl px-3 pb-12 sm:px-6">
        <section className="relative mt-5 overflow-hidden rounded-[28px] border border-primary/10 bg-secondary/40 px-6 py-9 sm:mt-7 sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-12 size-64 rounded-full border border-primary/10 sm:size-80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 left-12 size-64 rounded-full border border-primary/10 sm:size-80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-16 hidden -translate-y-1/2 lg:block"
          >
            <div className="flex size-36 items-center justify-center rounded-full border border-primary/10 bg-card/30 lg:size-44">
              <PistachioIcon className="size-16 -rotate-12 text-primary/40 lg:size-20" />
            </div>
          </div>
          <div className="relative max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/60 px-3 py-1.5 text-xs font-medium text-secondary-foreground">
              <Sparkles className="size-3.5" aria-hidden="true" />
              همراه لحظه‌های خوب شما
            </span>
            <h1 className="mt-5 text-2xl leading-relaxed font-extrabold tracking-tight sm:text-3xl">
              به پسته عادل خوش اومدی<span className="text-primary">.</span>
            </h1>
            <p className="mt-2 max-w-md text-sm leading-8 text-muted-foreground">
              اینجا می‌تونی سفارش‌هات رو یک‌جا ببینی و از آخرین وضعیتشون باخبر
              بشی.
            </p>
          </div>
        </section>

        <section aria-labelledby="orders-heading" className="py-8 sm:py-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-bold text-primary">
                حساب کاربری شما
              </p>
              <h2
                id="orders-heading"
                className="text-xl font-extrabold tracking-tight sm:text-2xl"
              >
                سفارش‌های من
              </h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                جزئیات و وضعیت سفارش‌هات رو اینجا دنبال کن.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-border/70 bg-card px-4 py-2 text-xs font-medium text-muted-foreground">
              <ClipboardList
                className="size-4 text-primary"
                aria-hidden="true"
              />
              <span>{total.toLocaleString("fa-IR")} سفارش</span>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
              <span className="flex size-16 items-center justify-center rounded-3xl bg-secondary text-secondary-foreground">
                <ClipboardList
                  className="size-7"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </span>
              <h3 className="mt-5 text-lg font-bold">هنوز سفارشی ثبت نشده</h3>
              <p className="mt-2 max-w-sm text-sm leading-7 text-muted-foreground">
                وقتی سفارشی ثبت کنی، جزئیات و وضعیتش رو اینجا می‌بینی.
              </p>
            </div>
          ) : (
            <ul className="grid auto-rows-fr gap-4 lg:grid-cols-2">
              {orders.map((order) => (
                <li key={order.id} className="min-w-0">
                  <CustomerOrderItem order={order} />
                </li>
              ))}
            </ul>
          )}

          {totalPages > 1 && (
            <Pagination className="mt-8">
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
        </section>
      </main>
    </>
  );
}

export default Home;
