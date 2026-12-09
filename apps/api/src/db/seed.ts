import { argon2id, hash } from "argon2";
import { db } from "./index.js";
import { products, users } from "./schema.js";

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

  const insertedProducts = await db
    .insert(products)
    .values([
      { id: 1, title: "پسته فندقی", price: 1_000_000, inStock: true },
      { id: 2, title: "پسته احمدآقایی", price: 1_500_000, inStock: true },
      { id: 3, title: "پسته اکبری", price: 1_000_000, inStock: true },
      { id: 4, title: "پسته کله‌قوچی", price: 2_000_000, inStock: true },
      { id: 5, title: "مغز پسته فندقی", price: 2_000_000, inStock: true },
      { id: 6, title: "مغز پسته احمدآقایی", price: 2_000_000, inStock: true },
      { id: 7, title: "مغز پسته اکبری", price: 1_300_000, inStock: true },
      { id: 8, title: "مغز پسته کله‌قوچی", price: 2_500_000, inStock: true },
    ])
    .onConflictDoNothing({ target: products.id })
    .returning({ id: products.id });

  console.log(`Products created: ${insertedProducts.length}`);

  process.exit(0);
}

seed();
