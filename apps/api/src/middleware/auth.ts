import { getCookie } from "hono/cookie";
import { defineMiddleware } from "hono/handler";
import { verify } from "hono/jwt";
import * as z from "zod";

const sessionPayload = z.object({
  sub: z
    .string()
    .regex(/^[1-9]\d*$/)
    .refine((id) => Number.isSafeInteger(Number(id))),
  role: z.enum(["admin", "customer"]),
  exp: z.number().int().positive(),
});

export type SessionVariables = {
  session: z.infer<typeof sessionPayload>;
};

const requireRole = (role?: z.infer<typeof sessionPayload>["role"]) =>
  defineMiddleware<{ Variables: SessionVariables }>(async (c, next) => {
    const token = getCookie(c, "session");
    if (!token) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET is required");
    }

    let payload;
    try {
      payload = await verify(token, secret, "HS256");
    } catch {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const result = sessionPayload.safeParse(payload);
    if (!result.success || result.data.exp <= Math.floor(Date.now() / 1000)) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    if (role && result.data.role !== role) {
      return c.json({ error: "Forbidden" }, 403);
    }

    c.set("session", result.data);
    await next();
  });

export const authenticated = requireRole();
export const adminOnly = requireRole("admin");
export const customerOnly = requireRole("customer");
