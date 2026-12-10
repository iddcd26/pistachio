import * as z from "zod";
import { db } from "../src/db/index.js";
import { users } from "../src/db/schema.js";

const argsSchema = z.tuple([
  z
    .string()
    .trim()
    .regex(/^09\d{9}$/),
]);

async function main() {
  const args = argsSchema.safeParse(process.argv.slice(2));

  if (!args.success) {
    throw new Error("Expected one phone number in the format 09123456789");
  }

  const [phoneNumber] = args.data;

  try {
    const [customer] = await db
      .insert(users)
      .values({ phoneNumber, role: "customer" })
      .onConflictDoNothing({ target: users.phoneNumber })
      .returning({
        id: users.id,
        phoneNumber: users.phoneNumber,
        role: users.role,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      });

    if (!customer) {
      throw new Error("A user with this phone number already exists");
    }

    console.log(JSON.stringify(customer));
  } finally {
    db.$client.close();
  }
}

main().catch((error: unknown) => {
  console.error(
    JSON.stringify({
      error:
        error instanceof Error ? error.message : "Failed to create customer",
    }),
  );
  process.exitCode = 1;
});
