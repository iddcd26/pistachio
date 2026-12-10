import { isRouteErrorResponse, Link, useRouteError } from "react-router";

function AdminError() {
  const error = useRouteError();
  const forbidden = isRouteErrorResponse(error) && error.status === 403;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p>
        {forbidden
          ? "این حساب دسترسی مدیریت ندارد."
          : "بررسی دسترسی ممکن نیست. لطفاً دوباره تلاش کنید."}
      </p>
      <Link className="underline" to="/admin/login">
        ورود به پنل مدیریت
      </Link>
    </main>
  );
}

export default AdminError;
