import { AdminSidebar } from "@/components/admin-sidebar";
import { NavigationProgress } from "@/components/navigation-progress";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import Admin from "@/routes/admin";
import AdminLogin from "@/routes/admin-login";
import ErrorPage from "@/routes/error";
import Home from "@/routes/home";
import {
  adminLoader,
  adminStatsLoader,
  customerLoader,
  notFoundLoader,
  ordersLoader,
  productsLoader,
  wholesaleProductsLoader,
} from "@/routes/loaders";
import CustomerLogin from "@/routes/login";
import Orders from "@/routes/orders";
import Products from "@/routes/products";
import WholesaleProducts from "@/routes/wholesale-products";
import { Outlet, type RouteObject } from "react-router";

export const routes: RouteObject[] = [
  {
    element: (
      <>
        <NavigationProgress />
        <Outlet />
      </>
    ),
    ErrorBoundary: ErrorPage,
    children: [
      {
        path: "/",
        loader: customerLoader,
        hydrateFallbackElement: (
          <main className="space-y-6 p-4" role="status">
            <span className="sr-only">در حال دریافت اطلاعات</span>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-28 w-full max-w-sm" />
          </main>
        ),
        element: <Home />,
      },
      {
        path: "/login",
        element: <CustomerLogin />,
      },
      {
        path: "/admin",
        loader: adminLoader,
        hydrateFallbackElement: (
          <main className="space-y-6 p-4" role="status">
            <span className="sr-only">در حال دریافت اطلاعات</span>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-28 w-full max-w-sm" />
          </main>
        ),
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
          {
            index: true,
            loader: adminStatsLoader,
            element: <Admin />,
          },
          {
            path: "products",
            loader: productsLoader,
            element: <Products />,
          },
          {
            path: "wholesale-products",
            loader: wholesaleProductsLoader,
            element: <WholesaleProducts />,
          },
          {
            path: "orders",
            loader: ordersLoader,
            element: <Orders />,
          },
        ],
      },
      {
        path: "/admin/login",
        element: <AdminLogin />,
      },
      {
        path: "*",
        loader: notFoundLoader,
      },
    ],
  },
];
