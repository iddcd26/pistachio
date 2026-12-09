import { zValidator } from "@hono/zod-validator";
import { verify } from "argon2";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { deleteCookie, setCookie } from "hono/cookie";
import { sign } from "hono/jwt";
import * as z from "zod";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { authenticated, type SessionVariables } from "../middleware/auth.js";

const authRouter = new Hono<{ Variables: SessionVariables }>();
const loginBody = z.object({
  phoneNumber: z.string().min(1),
  password: z.string().min(1),
});
const sessionDuration = 30 * 24 * 60 * 60;

authRouter.get("/me", authenticated, async (c) => {
  const [user] = await db
    .select({ id: users.id, phoneNumber: users.phoneNumber, role: users.role })
    .from(users)
    .where(eq(users.id, Number(c.get("session").sub)))
    .limit(1);

  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  return c.json(user);
});

authRouter.post("/logout", authenticated, (c) => {
  deleteCookie(c, "session", { path: "/" });
  return c.json({ success: true });
});

authRouter.post(
  "/login",
  zValidator("json", loginBody, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid login input" }, 400);
    }
  }),
  async (c) => {
    const { phoneNumber, password } = c.req.valid("json");
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.phoneNumber, phoneNumber))
      .limit(1);

    if (!user?.passwordHash || !(await verify(user.passwordHash, password))) {
      return c.json({ error: "Invalid credentials" }, 401);
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET is required");
    }

    const issuedAt = Math.floor(Date.now() / 1000);
    const token = await sign(
      {
        sub: String(user.id),
        role: user.role,
        iat: issuedAt,
        exp: issuedAt + sessionDuration,
      },
      secret,
      "HS256",
    );

    setCookie(c, "session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Lax",
      path: "/",
      maxAge: sessionDuration,
    });

    return c.json({
      id: user.id,
      phoneNumber: user.phoneNumber,
      role: user.role,
    });
  },
);

export default authRouter;
