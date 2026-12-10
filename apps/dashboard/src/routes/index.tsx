import { AdminSidebar } from "@/components/admin-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getCurrentUser } from "@/lib/api";
import Admin from "@/routes/admin";
import AdminLogin from "@/routes/admin-login";
import Home from "@/routes/home";
import {
  isRouteErrorResponse,
  Link,
  Outlet,
  redirect,
  useRouteError,
  type RouteObject,
} from "react-router";

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/admin",
    loader: async ({ request }) => {
      const response = await getCurrentUser(request.signal);

      if (!response.ok) {
        if (response.status === 401) return redirect("/admin/login");
        if (response.status === 403)
          throw new Response("Forbidden", { status: 403 });
        throw new Response("Unable to verify session", { status: 503 });
      }

      if (response.user.role !== "admin") {
        throw new Response("Forbidden", { status: 403 });
      }

      return null;
    },
    ErrorBoundary: function AdminError() {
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
    },
    element: (
      <TooltipProvider>
        <SidebarProvider dir="rtl">
          <AdminSidebar />
          <SidebarInset>
            <header className="flex items-center p-4">
              <SidebarTrigger aria-label="باز و بسته کردن منو" />
            </header>
            <Outlet />
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    ),
    children: [
      { index: true, element: <Admin /> },
      { path: "products", element: <h1 className="px-4">محصولات</h1> },
      {
        path: "wholesale-products",
        element: <h1 className="px-4">محصولات عمده</h1>,
      },
      { path: "orders", element: <h1 className="px-4">سفارش‌ها</h1> },
    ],
  },
  {
    path: "/admin/login",
    element: <AdminLogin />,
  },
];
