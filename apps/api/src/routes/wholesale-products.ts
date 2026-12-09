import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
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
const createBody = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  price: integerField,
  amount: integerField,
  image: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z
      .file()
      .min(1)
      .max(maxImageSize)
      .mime(["image/png", "image/jpeg", "image/webp"])
      .optional(),
  ),
});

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

export default wholesaleProductsRouter;
