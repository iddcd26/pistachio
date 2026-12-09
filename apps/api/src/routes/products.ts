import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import * as z from "zod";
import { db } from "../db/index.js";
import { products } from "../db/schema.js";
import { adminOnly } from "../middleware/auth.js";

const productsRouter = new Hono();
const productIdParams = z.object({
  id: z
    .string()
    .regex(/^-?\d+$/)
    .transform(Number)
    .pipe(z.number().int()),
});
const priceBody = z.object({ price: z.number().int().nonnegative() });
const inStockBody = z.object({ inStock: z.boolean() });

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

productsRouter.patch(
  "/:id/price",
  adminOnly,
  zValidator("param", productIdParams, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid product ID" }, 400);
    }
  }),
  zValidator("json", priceBody, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid price" }, 400);
    }
  }),
  async (c) => {
    const { id } = c.req.valid("param");
    const { price } = c.req.valid("json");
    const [product] = await db
      .update(products)
      .set({ price })
      .where(eq(products.id, id))
      .returning();

    if (!product) {
      return c.json({ error: "Not Found" }, 404);
    }

    return c.json(product);
  },
);

productsRouter.patch(
  "/:id/in-stock",
  adminOnly,
  zValidator("param", productIdParams, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid product ID" }, 400);
    }
  }),
  zValidator("json", inStockBody, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid stock status" }, 400);
    }
  }),
  async (c) => {
    const { id } = c.req.valid("param");
    const { inStock } = c.req.valid("json");
    const [product] = await db
      .update(products)
      .set({ inStock })
      .where(eq(products.id, id))
      .returning();

    if (!product) {
      return c.json({ error: "Not Found" }, 404);
    }

    return c.json(product);
  },
);

export default productsRouter;
