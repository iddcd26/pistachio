import type { Product } from "@/lib/types";
import * as z from "zod";

const apiUrl = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

const productSchema = z.object({
  id: z.number(),
  title: z.string(),
  price: z.number(),
  inStock: z.boolean(),
}) satisfies z.ZodType<Product>;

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
    .object({ adminCount: z.number() })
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

export async function logout() {
  const response = await fetch(`${apiUrl}/auth/logout`, {
    method: "POST",
    credentials: "include",
  });

  return { ok: response.ok, status: response.status };
}
