import Admin from "@/routes/admin";
import AdminLogin from "@/routes/admin-login";
import Home from "@/routes/home";
import type { RouteObject } from "react-router";

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/admin",
    element: <Admin />,
  },
  {
    path: "/admin/login",
    element: <AdminLogin />,
  },
];
