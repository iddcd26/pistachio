import { count, sql } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../db/index.js";
import { orders, users, wholesaleProducts } from "../db/schema.js";
import { adminOnly } from "../middleware/auth.js";

const dashboardRouter = new Hono();

dashboardRouter.get("/admin/stats", adminOnly, async (c) => {
  const [[userStats], [orderStats], [wholesaleStats]] = await Promise.all([
    db
      .select({
        adminCount: count(sql`case when ${users.role} = 'admin' then 1 end`),
        customerCount: count(
          sql`case when ${users.role} = 'customer' then 1 end`,
        ),
      })
      .from(users),
    db
      .select({
        orderCount: count(),
        pendingOrderCount: count(
          sql`case when ${orders.status} = 'pending' then 1 end`,
        ),
      })
      .from(orders),
    db.select({ wholesaleCount: count() }).from(wholesaleProducts),
  ]);

  return c.json({ ...userStats, ...orderStats, ...wholesaleStats });
});

export default dashboardRouter;
