import { zValidator } from "@hono/zod-validator";
import { and, count, desc, eq, inArray, sql } from "drizzle-orm";
import { Hono } from "hono";
import * as z from "zod";
import { db } from "../db/index.js";
import { orderItems, orders, users } from "../db/schema.js";
import {
  adminOnly,
  customerOnly,
  type SessionVariables,
} from "../middleware/auth.js";

const ordersRouter = new Hono<{ Variables: SessionVariables }>();
const positiveIntegerQuery = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.number().int().positive());
const orderIdParams = z.object({ id: positiveIntegerQuery });
const paginationQuery = z
  .object({
    page: positiveIntegerQuery.default(1),
    limit: positiveIntegerQuery.pipe(z.number().max(100)).default(20),
  })
  .refine(({ page, limit }) => Number.isSafeInteger((page - 1) * limit));

async function withOrderItems<T extends { id: number }>(rows: T[]) {
  const items = rows.length
    ? await db
        .select()
        .from(orderItems)
        .where(
          inArray(
            orderItems.orderId,
            rows.map((row) => row.id),
          ),
        )
        .orderBy(orderItems.id)
    : [];
  const itemsByOrder = new Map<number, typeof items>();
  for (const item of items) {
    const orderItems = itemsByOrder.get(item.orderId) ?? [];
    orderItems.push(item);
    itemsByOrder.set(item.orderId, orderItems);
  }

  return rows.map((row) => ({
    ...row,
    items: itemsByOrder.get(row.id) ?? [],
  }));
}

async function transitionOrder(id: number, action: "cancel" | "next") {
  const [order] = await db
    .update(orders)
    .set({
      status:
        action === "cancel"
          ? "cancelled"
          : sql`case when ${orders.status} = 'pending' then 'processing' else 'completed' end`,
    })
    .where(
      and(
        eq(orders.id, id),
        action === "cancel"
          ? eq(orders.status, "pending")
          : inArray(orders.status, ["pending", "processing"]),
      ),
    )
    .returning();

  if (order) {
    return { body: order, status: 200 } as const;
  }

  const [existing] = await db
    .select({ id: orders.id })
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);

  if (!existing) {
    return { body: { error: "Not Found" }, status: 404 } as const;
  }

  return {
    body: { error: "Invalid order status transition" },
    status: 409,
  } as const;
}

ordersRouter.get(
  "/orders",
  customerOnly,
  zValidator("query", paginationQuery, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid pagination" }, 400);
    }
  }),
  async (c) => {
    const { page, limit } = c.req.valid("query");
    const customerId = Number(c.get("session").sub);
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.customerId, customerId))
      .orderBy(desc(orders.createdAt), desc(orders.id))
      .limit(limit)
      .offset((page - 1) * limit);
    const [{ total }] = await db
      .select({ total: count() })
      .from(orders)
      .where(eq(orders.customerId, customerId));

    return c.json({ items: await withOrderItems(rows), total });
  },
);

ordersRouter.get(
  "/admin/orders",
  adminOnly,
  zValidator("query", paginationQuery, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid pagination" }, 400);
    }
  }),
  async (c) => {
    const { page, limit } = c.req.valid("query");
    const rows = await db
      .select({
        id: orders.id,
        customerId: orders.customerId,
        note: orders.note,
        status: orders.status,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
        customer: {
          id: users.id,
          phoneNumber: users.phoneNumber,
        },
      })
      .from(orders)
      .innerJoin(users, eq(orders.customerId, users.id))
      .orderBy(
        sql`case when ${orders.status} = 'pending' then 0 else 1 end`,
        desc(orders.createdAt),
        desc(orders.id),
      )
      .limit(limit)
      .offset((page - 1) * limit);
    const [{ total }] = await db
      .select({ total: count() })
      .from(orders)
      .innerJoin(users, eq(orders.customerId, users.id));

    return c.json({
      items: await withOrderItems(rows),
      total,
    });
  },
);

ordersRouter.patch(
  "/admin/orders/:id/cancel",
  adminOnly,
  zValidator("param", orderIdParams, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid order ID" }, 400);
    }
  }),
  async (c) => {
    const { id } = c.req.valid("param");
    const result = await transitionOrder(id, "cancel");
    return c.json(result.body, result.status);
  },
);

ordersRouter.patch(
  "/admin/orders/:id/next",
  adminOnly,
  zValidator("param", orderIdParams, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid order ID" }, 400);
    }
  }),
  async (c) => {
    const { id } = c.req.valid("param");
    const result = await transitionOrder(id, "next");
    return c.json(result.body, result.status);
  },
);

export default ordersRouter;
