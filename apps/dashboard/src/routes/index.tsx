import { getCurrentUser } from "@/lib/api";
import Admin from "@/routes/admin";
import AdminError from "@/routes/admin-error";
import AdminLogin from "@/routes/admin-login";
import Home from "@/routes/home";
import { redirect, type RouteObject } from "react-router";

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
    errorElement: <AdminError />,
    children: [{ index: true, element: <Admin /> }],
  },
  {
    path: "/admin/login",
    element: <AdminLogin />,
  },
];
