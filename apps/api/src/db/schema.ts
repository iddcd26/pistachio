import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  phoneNumber: text("phone_number").notNull().unique(),
  role: text("role", { enum: ["admin", "customer"] }).notNull(),
  passwordHash: text("password_hash"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`)
    .$onUpdate(() => new Date()),
});

export const otpChallenges = sqliteTable("otp_challenges", {
  phoneNumber: text("phone_number").primaryKey(),
  codeHash: text("code_hash").notNull(),
  expiresAt: integer("expires_at").notNull(),
  requestedAt: integer("requested_at").notNull(),
  attempts: integer("attempts").notNull().default(0),
});

export const products = sqliteTable("products", {
  id: integer("id").primaryKey(),
  title: text("title").notNull(),
  price: integer("price").notNull(),
  inStock: integer("in_stock", { mode: "boolean" }).notNull(),
});

export const wholesaleProducts = sqliteTable("wholesale_products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(),
  amount: integer("amount").notNull(),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});
