import type {
  CustomerOrder,
  Order,
  Product,
  WholesaleProduct,
} from "@/lib/types";
import * as z from "zod";

export const apiUrl = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

const productSchema = z.object({
  id: z.number(),
  title: z.string(),
  price: z.number(),
  inStock: z.boolean(),
}) satisfies z.ZodType<Product>;

const wholesaleProductSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  price: z.number(),
  amount: z.number(),
  image: z.string().nullable(),
  createdAt: z.string(),
}) satisfies z.ZodType<WholesaleProduct>;

const customerOrderSchema = z.object({
  id: z.number(),
  customerId: z.number(),
  note: z.string(),
  status: z.enum(["pending", "processing", "completed", "cancelled"]),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  items: z.array(
    z.object({
      id: z.number(),
      orderId: z.number(),
      title: z.string(),
      unitPrice: z.number(),
      quantity: z.number(),
    }),
  ),
}) satisfies z.ZodType<CustomerOrder>;

const orderSchema = customerOrderSchema.extend({
  customer: z.object({
    id: z.number(),
    phoneNumber: z.string(),
  }),
}) satisfies z.ZodType<Order>;

export async function getCurrentUser(signal?: AbortSignal) {
  const response = await fetch(`${apiUrl}/auth/me`, {
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    return { ok: false as const, status: response.status };
  }

  const user = z.object({ role: z.string() }).parse(await response.json());
  return { ok: true as const, user };
}

export async function getAdminStats(signal?: AbortSignal) {
  const response = await fetch(`${apiUrl}/dashboard/admin/stats`, {
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    return { ok: false as const, status: response.status };
  }

  const stats = z
    .object({
      adminCount: z.number(),
      customerCount: z.number(),
      orderCount: z.number(),
      pendingOrderCount: z.number(),
      wholesaleCount: z.number(),
    })
    .parse(await response.json());
  return { ok: true as const, stats };
}

export async function getProducts(signal?: AbortSignal) {
  const response = await fetch(`${apiUrl}/products`, {
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    return { ok: false as const, status: response.status };
  }

  const products = z.array(productSchema).parse(await response.json());
  return { ok: true as const, products };
}

export async function getWholesaleProducts(
  page: number,
  limit: number,
  signal?: AbortSignal,
) {
  const response = await fetch(
    `${apiUrl}/wholesale-products?page=${page}&limit=${limit}`,
    { credentials: "include", signal },
  );

  if (!response.ok) {
    return { ok: false as const, status: response.status };
  }

  const result = z
    .object({
      items: z.array(wholesaleProductSchema),
      total: z.number().int().nonnegative(),
    })
    .parse(await response.json());
  return { ok: true as const, ...result };
}

export async function getOrders(
  page: number,
  limit: number,
  orderId?: number,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (orderId !== undefined) params.set("orderId", String(orderId));
  const response = await fetch(`${apiUrl}/admin/orders?${params}`, {
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    return { ok: false as const, status: response.status };
  }

  const result = z
    .object({
      items: z.array(orderSchema),
      total: z.number().int().nonnegative(),
    })
    .parse(await response.json());
  return { ok: true as const, ...result };
}

export async function getCustomerOrders(
  page: number,
  limit: number,
  signal?: AbortSignal,
) {
  const response = await fetch(`${apiUrl}/orders?page=${page}&limit=${limit}`, {
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    return { ok: false as const, status: response.status };
  }

  const result = z
    .object({
      items: z.array(customerOrderSchema),
      total: z.number().int().nonnegative(),
    })
    .parse(await response.json());
  return { ok: true as const, ...result };
}

export async function transitionOrder(id: number, action: "next" | "cancel") {
  const response = await fetch(`${apiUrl}/admin/orders/${id}/${action}`, {
    method: "PATCH",
    credentials: "include",
  });

  return { ok: response.ok, status: response.status };
}

export async function createWholesaleProduct(body: FormData) {
  const response = await fetch(`${apiUrl}/wholesale-products`, {
    method: "POST",
    credentials: "include",
    body,
  });

  return { ok: response.ok, status: response.status };
}

export async function updateWholesaleProduct(id: number, body: FormData) {
  const response = await fetch(`${apiUrl}/wholesale-products/${id}`, {
    method: "PATCH",
    credentials: "include",
    body,
  });

  return { ok: response.ok, status: response.status };
}

export async function deleteWholesaleProduct(id: number) {
  const response = await fetch(`${apiUrl}/wholesale-products/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  return { ok: response.ok, status: response.status };
}

export async function updateProductInStock(id: number, inStock: boolean) {
  const response = await fetch(`${apiUrl}/products/${id}/in-stock`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ inStock }),
  });

  return { ok: response.ok, status: response.status };
}

export async function updateProductPrice(id: number, price: number) {
  const response = await fetch(`${apiUrl}/products/${id}/price`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ price }),
  });

  return { ok: response.ok, status: response.status };
}

export async function requestOtp(phoneNumber: string) {
  const response = await fetch(`${apiUrl}/auth/request-otp`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phoneNumber }),
  });

  return { ok: response.ok, status: response.status };
}

export async function verifyOtp(phoneNumber: string, code: string) {
  const response = await fetch(`${apiUrl}/auth/verify-otp`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phoneNumber, code }),
  });

  return { ok: response.ok, status: response.status };
}

export async function login(phoneNumber: string, password: string) {
  const response = await fetch(`${apiUrl}/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phoneNumber, password }),
  });

  if (!response.ok) {
    return { ok: false as const, status: response.status };
  }

  const user = z.object({ role: z.string() }).parse(await response.json());
  return { ok: true as const, user };
}

export async function updatePassword(
  currentPassword: string,
  newPassword: string,
) {
  const response = await fetch(`${apiUrl}/auth/password`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ currentPassword, newPassword }),
  });

  const body = response.ok ? null : await response.json().catch(() => null);
  const error = z.object({ error: z.string() }).safeParse(body);
  return {
    ok: response.ok,
    status: response.status,
    error: error.success ? error.data.error : undefined,
  };
}

export async function logout() {
  const response = await fetch(`${apiUrl}/auth/logout`, {
    method: "POST",
    credentials: "include",
  });

  return { ok: response.ok, status: response.status };
}
