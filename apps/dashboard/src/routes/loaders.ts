import {
  getAdminStats,
  getCurrentUser,
  getCustomerOrders,
  getOrders,
  getProducts,
  getWholesaleProducts,
} from "@/lib/api";
import { redirect, replace, type LoaderFunctionArgs } from "react-router";

export async function customerLoader({ request }: LoaderFunctionArgs) {
  const response = await getCurrentUser(request.signal);

  if (!response.ok) {
    if (response.status === 401 || response.status === 403)
      return redirect("/login");
    throw new Response("Unable to verify session", { status: 503 });
  }

  if (response.user.role !== "customer") {
    return redirect("/login");
  }

  const limit = 6;
  const url = new URL(request.url);
  const pageParam = url.searchParams.get("page");
  const page = pageParam === null ? 1 : Number(pageParam);

  function redirectToPage(target: number) {
    if (target === 1) {
      url.searchParams.delete("page");
    } else {
      url.searchParams.set("page", String(target));
    }
    return replace(`${url.pathname}${url.search}${url.hash}`);
  }

  if (
    (pageParam !== null && !/^[1-9]\d*$/.test(pageParam)) ||
    !Number.isSafeInteger(page) ||
    !Number.isSafeInteger((page - 1) * limit)
  ) {
    return redirectToPage(1);
  }

  let ordersResponse: Awaited<ReturnType<typeof getCustomerOrders>>;
  try {
    ordersResponse = await getCustomerOrders(page, limit, request.signal);
  } catch (error) {
    if (request.signal.aborted) throw error;
    throw new Response("Unable to load orders", { status: 503 });
  }

  if (!ordersResponse.ok) {
    if (ordersResponse.status === 401 || ordersResponse.status === 403)
      return redirect("/login");
    throw new Response("Unable to load orders", { status: 503 });
  }

  const totalPages = Math.max(1, Math.ceil(ordersResponse.total / limit));
  if (page > totalPages) return redirectToPage(totalPages);

  return {
    orders: ordersResponse.items,
    total: ordersResponse.total,
    page,
    totalPages,
  };
}

export async function adminLoader({ request }: LoaderFunctionArgs) {
  const response = await getCurrentUser(request.signal);

  if (!response.ok) {
    if (response.status === 401 || response.status === 403)
      return redirect("/admin/login");
    throw new Response("Unable to verify session", { status: 503 });
  }

  if (response.user.role !== "admin") {
    return redirect("/admin/login");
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
    if (response.status === 401 || response.status === 403)
      return redirect("/admin/login");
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
    if (response.status === 401 || response.status === 403)
      return redirect("/admin/login");
    throw new Response("Unable to load products", { status: 503 });
  }

  return response.products;
}

export async function wholesaleProductsLoader({ request }: LoaderFunctionArgs) {
  const limit = 12;
  const url = new URL(request.url);
  const pageParam = url.searchParams.get("page");
  const page = pageParam === null ? 1 : Number(pageParam);

  function redirectToPage(target: number) {
    if (target === 1) {
      url.searchParams.delete("page");
    } else {
      url.searchParams.set("page", String(target));
    }
    return replace(`${url.pathname}${url.search}${url.hash}`);
  }

  if (
    (pageParam !== null && !/^[1-9]\d*$/.test(pageParam)) ||
    !Number.isSafeInteger(page) ||
    !Number.isSafeInteger((page - 1) * limit)
  ) {
    return redirectToPage(1);
  }

  let response: Awaited<ReturnType<typeof getWholesaleProducts>>;

  try {
    response = await getWholesaleProducts(page, limit, request.signal);
  } catch (error) {
    if (request.signal.aborted) throw error;
    throw new Response("Unable to load wholesale products", { status: 503 });
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403)
      return redirect("/admin/login");
    throw new Response("Unable to load wholesale products", { status: 503 });
  }

  const totalPages = Math.max(1, Math.ceil(response.total / limit));
  if (page > totalPages) return redirectToPage(totalPages);

  return { products: response.items, page, totalPages };
}

export async function ordersLoader({ request }: LoaderFunctionArgs) {
  const limit = 12;
  const url = new URL(request.url);
  const pageParam = url.searchParams.get("page");
  const page = pageParam === null ? 1 : Number(pageParam);
  const orderIdParam = url.searchParams.get("orderId");
  const orderId = orderIdParam === null ? undefined : Number(orderIdParam);

  function redirectToPage(target: number) {
    if (target === 1) {
      url.searchParams.delete("page");
    } else {
      url.searchParams.set("page", String(target));
    }
    return replace(`${url.pathname}${url.search}${url.hash}`);
  }

  if (
    (pageParam !== null && !/^[1-9]\d*$/.test(pageParam)) ||
    !Number.isSafeInteger(page) ||
    !Number.isSafeInteger((page - 1) * limit)
  ) {
    return redirectToPage(1);
  }

  if (
    orderIdParam !== null &&
    (!/^[1-9]\d*$/.test(orderIdParam) || !Number.isSafeInteger(orderId))
  ) {
    url.searchParams.delete("orderId");
    url.searchParams.delete("page");
    return replace(`${url.pathname}${url.search}${url.hash}`);
  }

  let response: Awaited<ReturnType<typeof getOrders>>;

  try {
    response = await getOrders(page, limit, orderId, request.signal);
  } catch (error) {
    if (request.signal.aborted) throw error;
    throw new Response("Unable to load orders", { status: 503 });
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403)
      return redirect("/admin/login");
    throw new Response("Unable to load orders", { status: 503 });
  }

  const totalPages = Math.max(1, Math.ceil(response.total / limit));
  if (page > totalPages) return redirectToPage(totalPages);

  return { orders: response.items, page, totalPages, orderId };
}

export function notFoundLoader() {
  throw new Response("Not Found", { status: 404 });
}
