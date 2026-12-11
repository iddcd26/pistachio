import { SquareAccordion } from "@/components/loading-ui/square-accordion";
import { PistachioIcon } from "@/components/pistachio-icon";

export function RouteLoading() {
  return (
    <main
      dir="rtl"
      className="flex min-h-svh items-center justify-center bg-background px-4 py-12"
    >
      <div className="w-full max-w-sm rounded-3xl border border-border/70 bg-card px-8 py-10 text-center shadow-lg">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
          <PistachioIcon className="size-6" />
        </span>
        <p className="mt-4 text-base font-extrabold text-card-foreground">
          پسته عادل
        </p>
        <div dir="ltr" className="my-8 flex justify-center">
          <SquareAccordion />
        </div>
        <p className="text-sm font-medium text-muted-foreground">
          در حال دریافت اطلاعات، لطفاً کمی صبر کنید...
        </p>
      </div>
    </main>
  );
}
