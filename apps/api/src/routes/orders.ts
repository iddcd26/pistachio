import { zValidator } from "@hono/zod-validator";
import { count, desc, eq, sql } from "drizzle-orm";
import { Hono } from "hono";
import * as z from "zod";
import { db } from "../db/index.js";
import { orders, users } from "../db/schema.js";
import { adminOnly } from "../middleware/auth.js";

const ordersRouter = new Hono();
const positiveIntegerQuery = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.number().int().positive());
const paginationQuery = z
  .object({
    page: positiveIntegerQuery.default(1),
    limit: positiveIntegerQuery.pipe(z.number().max(100)).default(20),
  })
  .refine(({ page, limit }) => Number.isSafeInteger((page - 1) * limit));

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

    return c.json({ items: rows, total });
  },
);

export default ordersRouter;
