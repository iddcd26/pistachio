import { count, eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { adminOnly } from "../middleware/auth.js";

const dashboardRouter = new Hono();

dashboardRouter.get("/admin/stats", adminOnly, async (c) => {
  const [stats] = await db
    .select({ adminCount: count() })
    .from(users)
    .where(eq(users.role, "admin"));

  return c.json(stats);
});

export default dashboardRouter;
