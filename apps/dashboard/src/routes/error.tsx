import { NavigationProgress } from "@/components/navigation-progress";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  isRouteErrorResponse,
  Link,
  useRevalidator,
  useRouteError,
} from "react-router";

export default function ErrorPage() {
  const error = useRouteError();
  const revalidator = useRevalidator();
  const status = isRouteErrorResponse(error) ? error.status : undefined;
  const isLoading = revalidator.state !== "idle";
  const notFound = status === 404;
  const forbidden = status === 403;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <NavigationProgress />
      <div role="alert">
        <h1 className="text-2xl font-semibold">
          {notFound ? "صفحه پیدا نشد" : "خطایی رخ داد"}
        </h1>
        <p className="mt-2">
          {notFound
            ? "صفحه مورد نظر وجود ندارد."
            : forbidden
              ? "این حساب دسترسی لازم را ندارد."
              : "انجام درخواست ممکن نیست. لطفاً دوباره تلاش کنید."}
        </p>
      </div>
      {!notFound && (
        <Button
          variant="outline"
          onClick={() => void revalidator.revalidate()}
          disabled={isLoading}
          aria-busy={isLoading}
        >
          تلاش دوباره
          {isLoading && <Spinner aria-hidden="true" />}
        </Button>
      )}
      <Link className="underline" to={forbidden ? "/admin/login" : "/"}>
        {forbidden ? "ورود به پنل مدیریت" : "بازگشت به خانه"}
      </Link>
    </main>
  );
}
