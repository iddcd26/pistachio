import { zValidator } from "@hono/zod-validator";
import { count, desc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import * as z from "zod";
import { db } from "../db/index.js";
import { wholesaleProducts } from "../db/schema.js";
import { adminOnly } from "../middleware/auth.js";

const wholesaleProductsRouter = new Hono();
const storageDirectory = resolve("storage", "wholesale-products");
const maxImageSize = 5 * 1024 * 1024;
const imageExtensions: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
const integerField = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.number().int().nonnegative());
const productIdParams = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.number().int().positive()),
});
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
const imageFile = z
  .file()
  .min(1)
  .max(maxImageSize)
  .mime(["image/png", "image/jpeg", "image/webp"]);
const createBody = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  price: integerField,
  amount: integerField,
  image: z.preprocess(
    (value) => (value === "" ? undefined : value),
    imageFile.optional(),
  ),
});
const updateBody = createBody
  .partial()
  .extend({
    image: z.union([imageFile, z.literal(""), z.literal("null")]).optional(),
  })
  .refine((body) => Object.values(body).some((value) => value !== undefined));

wholesaleProductsRouter.get(
  "/",
  zValidator("query", paginationQuery, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid pagination" }, 400);
    }
  }),
  async (c) => {
    const { page, limit } = c.req.valid("query");
    const rows = await db
      .select()
      .from(wholesaleProducts)
      .orderBy(desc(wholesaleProducts.createdAt), desc(wholesaleProducts.id))
      .limit(limit)
      .offset((page - 1) * limit);
    const [{ total }] = await db
      .select({ total: count() })
      .from(wholesaleProducts);
    return c.json({ items: rows, total });
  },
);

wholesaleProductsRouter.get(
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
      .from(wholesaleProducts)
      .where(eq(wholesaleProducts.id, id))
      .limit(1);

    if (!product) {
      return c.json({ error: "Not Found" }, 404);
    }

    return c.json(product);
  },
);

wholesaleProductsRouter.post(
  "/",
  adminOnly,
  zValidator("form", createBody, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid wholesale product input" }, 400);
    }
  }),
  async (c) => {
    const { title, description, price, amount, image } = c.req.valid("form");
    let imagePath: string | null = null;
    let filePath: string | undefined;

    if (image) {
      const bytes = Buffer.from(await image.arrayBuffer());
      const extension = imageExtensions[image.type];
      const filename = `${randomUUID()}.${extension}`;
      filePath = join(storageDirectory, filename);
      await mkdir(storageDirectory, { recursive: true });
      await writeFile(filePath, bytes, { flag: "wx" });
      imagePath = `/wholesale-products/${filename}`;
    }

    try {
      const [product] = await db
        .insert(wholesaleProducts)
        .values({ title, description, price, amount, image: imagePath })
        .returning();
      return c.json(product, 201);
    } catch (error) {
      if (filePath) {
        await unlink(filePath);
      }
      throw error;
    }
  },
);

wholesaleProductsRouter.patch(
  "/:id",
  adminOnly,
  zValidator("param", productIdParams, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid product ID" }, 400);
    }
  }),
  zValidator("form", updateBody, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid wholesale product input" }, 400);
    }
  }),
  async (c) => {
    const { id } = c.req.valid("param");
    const { image, ...fields } = c.req.valid("form");
    const [existing] = await db
      .select()
      .from(wholesaleProducts)
      .where(eq(wholesaleProducts.id, id))
      .limit(1);
    if (!existing) {
      return c.json({ error: "Not Found" }, 404);
    }

    let imagePath: string | null | undefined;
    let filePath: string | undefined;
    if (image === "" || image === "null") {
      imagePath = null;
    } else if (image) {
      const filename = `${randomUUID()}.${imageExtensions[image.type]}`;
      filePath = join(storageDirectory, filename);
      await mkdir(storageDirectory, { recursive: true });
      await writeFile(filePath, Buffer.from(await image.arrayBuffer()), {
        flag: "wx",
      });
      imagePath = `/wholesale-products/${filename}`;
    }

    let product;
    try {
      [product] = await db
        .update(wholesaleProducts)
        .set({ ...fields, image: imagePath })
        .where(eq(wholesaleProducts.id, id))
        .returning();
    } catch (error) {
      if (filePath) {
        await unlink(filePath);
      }
      throw error;
    }

    if (!product) {
      if (filePath) {
        await unlink(filePath);
      }
      return c.json({ error: "Not Found" }, 404);
    }

    if (image !== undefined && existing.image) {
      await unlink(join(storageDirectory, basename(existing.image)));
    }
    return c.json(product);
  },
);

wholesaleProductsRouter.delete(
  "/:id",
  adminOnly,
  zValidator("param", productIdParams, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid product ID" }, 400);
    }
  }),
  async (c) => {
    const { id } = c.req.valid("param");
    const [product] = await db
      .delete(wholesaleProducts)
      .where(eq(wholesaleProducts.id, id))
      .returning();

    if (!product) {
      return c.json({ error: "Not Found" }, 404);
    }

    if (product.image) {
      await unlink(join(storageDirectory, basename(product.image)));
    }
    return c.body(null, 204);
  },
);

export default wholesaleProductsRouter;
