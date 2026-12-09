import { argon2id, hash } from "argon2";
import { db } from "./index.js";
import { users } from "./schema.js";

async function seed() {
  const passwordHash = await hash("admin", { type: argon2id });
  const inserted = await db
    .insert(users)
    .values({ phoneNumber: "09012801843", role: "admin", passwordHash })
    .onConflictDoNothing({ target: users.phoneNumber })
    .returning({ id: users.id });

  console.log(
    inserted.length ? "Admin created" : "User already exists; no changes made",
  );

  process.exit(0);
}

seed();
