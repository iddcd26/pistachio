import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import * as z from "zod";
import { db } from "../db/index.js";
import { products } from "../db/schema.js";

const productsRouter = new Hono();
const productIdParams = z.object({
  id: z
    .string()
    .regex(/^-?\d+$/)
    .transform(Number)
    .pipe(z.number().int()),
});

productsRouter.get("/", async (c) => {
  const rows = await db.select().from(products);
  return c.json(rows);
});

productsRouter.get(
  "/:id",
  zValidator("param", productIdParams, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid product ID" }, 400);
    }
  }),
  async (c) => {
    const { id } = c.req.valid("param");

    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!product) {
      return c.json({ error: "Not Found" }, 404);
    }

    return c.json(product);
  },
);

export default productsRouter;
