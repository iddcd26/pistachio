import { and, eq } from "drizzle-orm";
import * as z from "zod";
import { orderItems, orders, users } from "../src/db/schema.js";

const orderSchema = z.strictObject({
  customerId: z.number().int().positive(),
  note: z.string().trim().min(1),
  status: z.enum(orders.status.enumValues),
  items: z
    .array(
      z.strictObject({
        title: z.string().trim().min(1),
        unitPrice: z.number().int().nonnegative(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
});

async function main() {
  const args = z.tuple([z.string()]).safeParse(process.argv.slice(2));

  if (!args.success) {
    throw new Error(
      "Expected one JSON argument containing customerId, note, status, and items",
    );
  }

  let input: unknown;
  try {
    input = JSON.parse(args.data[0]);
  } catch {
    throw new Error("Invalid JSON");
  }

  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(
      "Invalid order: customerId, note, status, and at least one valid item are required",
    );
  }

  const { customerId, note, status, items } = parsed.data;
  const { db } = await import("../src/db/index.js");

  try {
    const result = await db.transaction(async (tx) => {
      const [customer] = await tx
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.id, customerId), eq(users.role, "customer")))
        .limit(1);

      if (!customer) {
        throw new Error("Customer not found");
      }

      const [order] = await tx
        .insert(orders)
        .values({ customerId, note, status })
        .returning();
      const createdItems = await tx
        .insert(orderItems)
        .values(items.map((item) => ({ ...item, orderId: order.id })))
        .returning();

      return { ...order, items: createdItems };
    });

    try {
      const { notifyAdminsOfNewOrder } = await import(
        "../src/lib/push-notifications.js"
      );
      await notifyAdminsOfNewOrder(result.id);
    } catch {
      console.error("Failed to process order push notifications");
    }
    console.log(JSON.stringify(result));
  } finally {
    db.$client.close();
  }
}

main().catch((error: unknown) => {
  console.error(
    JSON.stringify({
      error: error instanceof Error ? error.message : "Failed to create order",
    }),
  );
  process.exitCode = 1;
});
