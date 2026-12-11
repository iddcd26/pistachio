import { zValidator } from "@hono/zod-validator";
import { and, count, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { Hono } from "hono";
import * as z from "zod";
import { db } from "../db/index.js";
import { notifyAdminsOfNewOrder } from "../lib/push-notifications.js";
import {
  orderItems,
  orders,
  products,
  users,
  wholesaleProducts,
} from "../db/schema.js";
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
const adminOrdersQuery = paginationQuery.safeExtend({
  orderId: positiveIntegerQuery.optional(),
});
const requestedItem = z.object({
  id: z.number().int(),
  amount: z.number().int().positive(),
});
const createOrderBody = z
  .object({
    note: z.string().trim().default(""),
    products: z.array(requestedItem).default([]),
    wholesaleProducts: z
      .array(requestedItem.extend({ id: z.number().int().positive() }))
      .default([]),
  })
  .refine(
    ({ products, wholesaleProducts }) =>
      products.length + wholesaleProducts.length > 0 &&
      new Set(products.map((item) => item.id)).size === products.length &&
      new Set(wholesaleProducts.map((item) => item.id)).size ===
        wholesaleProducts.length,
  );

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
  try {
    return await db.transaction(async (tx) => {
      const [order] = await tx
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
        if (action === "next" && order.status === "processing") {
          const items = await tx
            .select()
            .from(orderItems)
            .where(eq(orderItems.orderId, id));
          for (const item of items) {
            if (item.wholesaleProductId === null) continue;
            const [product] = await tx
              .update(wholesaleProducts)
              .set({
                amount: sql`${wholesaleProducts.amount} - ${item.quantity}`,
              })
              .where(
                and(
                  eq(wholesaleProducts.id, item.wholesaleProductId),
                  gte(wholesaleProducts.amount, item.quantity),
                ),
              )
              .returning({ id: wholesaleProducts.id });
            if (!product) throw new InsufficientWholesaleStockError();
          }
        }
        return { body: order, status: 200 } as const;
      }

      const [existing] = await tx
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
    });
  } catch (error) {
    if (error instanceof InsufficientWholesaleStockError) {
      return {
        body: {
          error: "Insufficient wholesale product stock or product not found",
        },
        status: 409,
      } as const;
    }
    throw error;
  }
}

class InsufficientWholesaleStockError extends Error {}

ordersRouter.post(
  "/orders",
  customerOnly,
  zValidator("json", createOrderBody, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid order input" }, 400);
    }
  }),
  async (c) => {
    const {
      note,
      products: requestedProducts,
      wholesaleProducts: requestedWholesale,
    } = c.req.valid("json");
    const customerId = Number(c.get("session").sub);

    const result = await db.transaction(async (tx) => {
      const [customer] = await tx
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.id, customerId), eq(users.role, "customer")))
        .limit(1);
      if (!customer) {
        return { body: { error: "Unauthorized" }, status: 401 } as const;
      }

      const items: {
        title: string;
        unitPrice: number;
        quantity: number;
        wholesaleProductId?: number;
      }[] = [];
      for (const requested of requestedProducts) {
        const [product] = await tx
          .select()
          .from(products)
          .where(eq(products.id, requested.id))
          .limit(1);
        if (!product) {
          return { body: { error: "Product not found" }, status: 404 } as const;
        }
        if (!product.inStock) {
          return {
            body: { error: "Product out of stock" },
            status: 409,
          } as const;
        }
        items.push({
          title: product.title,
          unitPrice: product.price,
          quantity: requested.amount,
        });
      }

      for (const requested of requestedWholesale) {
        const [product] = await tx
          .select()
          .from(wholesaleProducts)
          .where(eq(wholesaleProducts.id, requested.id))
          .limit(1);
        if (!product) {
          return {
            body: { error: "Wholesale product not found" },
            status: 404,
          } as const;
        }
        if (product.amount < requested.amount) {
          return {
            body: { error: "Insufficient wholesale product stock" },
            status: 409,
          } as const;
        }
        items.push({
          title: product.title,
          unitPrice: product.price,
          quantity: requested.amount,
          wholesaleProductId: product.id,
        });
      }

      const [order] = await tx
        .insert(orders)
        .values({ customerId, note })
        .returning();
      const createdItems = await tx
        .insert(orderItems)
        .values(items.map((item) => ({ ...item, orderId: order.id })))
        .returning();
      return { body: { ...order, items: createdItems }, status: 201 } as const;
    });

    if (result.status === 201) void notifyAdminsOfNewOrder(result.body.id);
    return c.json(result.body, result.status);
  },
);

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
  zValidator("query", adminOrdersQuery, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid order search or pagination" }, 400);
    }
  }),
  async (c) => {
    const { page, limit, orderId } = c.req.valid("query");
    const orderFilter =
      orderId === undefined ? undefined : eq(orders.id, orderId);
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
      .where(orderFilter)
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
      .innerJoin(users, eq(orders.customerId, users.id))
      .where(orderFilter);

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
