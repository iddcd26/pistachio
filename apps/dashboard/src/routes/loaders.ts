import {
  getAdminStats,
  getCurrentUser,
  getProducts,
  getWholesaleProducts,
} from "@/lib/api";
import { redirect, type LoaderFunctionArgs } from "react-router";

export async function adminLoader({ request }: LoaderFunctionArgs) {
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
}

export async function adminStatsLoader({ request }: LoaderFunctionArgs) {
  let response: Awaited<ReturnType<typeof getAdminStats>>;

  try {
    response = await getAdminStats(request.signal);
  } catch (error) {
    if (request.signal.aborted) throw error;
    throw new Response("Unable to load statistics", { status: 503 });
  }

  if (!response.ok) {
    if (response.status === 401) return redirect("/admin/login");
    if (response.status === 403) {
      throw new Response("Forbidden", { status: 403 });
    }
    throw new Response("Unable to load statistics", { status: 503 });
  }

  return response.stats;
}

export async function productsLoader({ request }: LoaderFunctionArgs) {
  let response: Awaited<ReturnType<typeof getProducts>>;

  try {
    response = await getProducts(request.signal);
  } catch (error) {
    if (request.signal.aborted) throw error;
    throw new Response("Unable to load products", { status: 503 });
  }

  if (!response.ok) {
    if (response.status === 401) return redirect("/admin/login");
    if (response.status === 403) {
      throw new Response("Forbidden", { status: 403 });
    }
    throw new Response("Unable to load products", { status: 503 });
  }

  return response.products;
}

export async function wholesaleProductsLoader({ request }: LoaderFunctionArgs) {
  let response: Awaited<ReturnType<typeof getWholesaleProducts>>;

  try {
    response = await getWholesaleProducts(request.signal);
  } catch (error) {
    if (request.signal.aborted) throw error;
    throw new Response("Unable to load wholesale products", { status: 503 });
  }

  if (!response.ok) {
    if (response.status === 401) return redirect("/admin/login");
    if (response.status === 403) {
      throw new Response("Forbidden", { status: 403 });
    }
    throw new Response("Unable to load wholesale products", { status: 503 });
  }

  return response.products;
}

export function notFoundLoader() {
  throw new Response("Not Found", { status: 404 });
}
