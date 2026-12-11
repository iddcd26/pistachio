import { zValidator } from "@hono/zod-validator";
import { argon2id, hash, verify } from "argon2";
import { and, eq, gt, lt, lte, ne, sql } from "drizzle-orm";
import { Hono, type Context } from "hono";
import { deleteCookie, setCookie } from "hono/cookie";
import { sign } from "hono/jwt";
import { createHmac, randomInt } from "node:crypto";
import * as z from "zod";
import { db } from "../db/index.js";
import { otpChallenges, users } from "../db/schema.js";
import {
  adminOnly,
  authenticated,
  type SessionVariables,
} from "../middleware/auth.js";

const authRouter = new Hono<{ Variables: SessionVariables }>();
const loginBody = z.object({
  phoneNumber: z.string().min(1),
  password: z.string().min(1),
});
const updatePasswordBody = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});
const phoneNumberSchema = z
  .string()
  .trim()
  .regex(/^09\d{9}$/);
const requestOtpBody = z.object({ phoneNumber: phoneNumberSchema });
const verifyOtpBody = requestOtpBody.extend({
  code: z.string().regex(/^\d{6}$/),
});
const sessionDuration = 30 * 24 * 60 * 60;
const otpDuration = 5 * 60;
const otpRequestInterval = 60;
const otpMaxAttempts = 5;

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is required");
  }
  return secret;
}

function hashOtp(phoneNumber: string, code: string, secret: string) {
  return createHmac("sha256", secret)
    .update(`${phoneNumber}:${code}`)
    .digest("hex");
}

async function setSession(
  c: Context,
  user: { id: number; phoneNumber: string; role: "admin" | "customer" },
) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const token = await sign(
    {
      sub: String(user.id),
      role: user.role,
      iat: issuedAt,
      exp: issuedAt + sessionDuration,
    },
    getSecret(),
    "HS256",
  );

  setCookie(c, "session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Lax",
    path: "/",
    maxAge: sessionDuration,
  });

  return { id: user.id, phoneNumber: user.phoneNumber, role: user.role };
}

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

authRouter.patch(
  "/password",
  adminOnly,
  zValidator("json", updatePasswordBody, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid password input" }, 400);
    }
  }),
  async (c) => {
    const { currentPassword, newPassword } = c.req.valid("json");
    const adminId = Number(c.get("session").sub);
    const [admin] = await db
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(and(eq(users.id, adminId), eq(users.role, "admin")))
      .limit(1);

    if (
      !admin?.passwordHash ||
      !(await verify(admin.passwordHash, currentPassword))
    ) {
      return c.json({ error: "Invalid current password" }, 401);
    }

    const passwordHash = await hash(newPassword, { type: argon2id });
    await db
      .update(users)
      .set({ passwordHash })
      .where(and(eq(users.id, adminId), eq(users.role, "admin")));

    return c.json({ success: true });
  },
);

authRouter.post(
  "/request-otp",
  zValidator("json", requestOtpBody, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid OTP request input" }, 400);
    }
  }),
  async (c) => {
    const { phoneNumber } = c.req.valid("json");
    const [admin] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.phoneNumber, phoneNumber), eq(users.role, "admin")))
      .limit(1);

    if (admin) {
      return c.json({ error: "OTP is not available for admins" }, 403);
    }

    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const now = Math.floor(Date.now() / 1000);
    const challenge = {
      phoneNumber,
      codeHash: hashOtp(phoneNumber, code, getSecret()),
      expiresAt: now + otpDuration,
      requestedAt: now,
      attempts: 0,
    };
    const inserted = await db
      .insert(otpChallenges)
      .values(challenge)
      .onConflictDoUpdate({
        target: otpChallenges.phoneNumber,
        set: challenge,
        setWhere: lte(otpChallenges.requestedAt, now - otpRequestInterval),
      })
      .returning({ phoneNumber: otpChallenges.phoneNumber });

    if (!inserted.length) {
      return c.json(
        { error: "Please wait before requesting another code" },
        429,
      );
    }

    if (process.env.NODE_ENV !== "production") {
      return c.json({ success: true, code });
    }

    return c.json({ success: true });
  },
);

authRouter.post(
  "/verify-otp",
  zValidator("json", verifyOtpBody, (result, c) => {
    if (!result.success) {
      return c.json({ error: "Invalid OTP verification input" }, 400);
    }
  }),
  async (c) => {
    const { phoneNumber, code } = c.req.valid("json");
    const now = Math.floor(Date.now() / 1000);
    const codeHash = hashOtp(phoneNumber, code, getSecret());
    const [challenge] = await db
      .delete(otpChallenges)
      .where(
        and(
          eq(otpChallenges.phoneNumber, phoneNumber),
          eq(otpChallenges.codeHash, codeHash),
          gt(otpChallenges.expiresAt, now),
          lt(otpChallenges.attempts, otpMaxAttempts),
        ),
      )
      .returning({ phoneNumber: otpChallenges.phoneNumber });

    if (!challenge) {
      await db
        .update(otpChallenges)
        .set({ attempts: sql`${otpChallenges.attempts} + 1` })
        .where(
          and(
            eq(otpChallenges.phoneNumber, phoneNumber),
            ne(otpChallenges.codeHash, codeHash),
            gt(otpChallenges.expiresAt, now),
            lt(otpChallenges.attempts, otpMaxAttempts),
          ),
        );
      return c.json({ error: "Invalid or expired OTP" }, 400);
    }

    await db
      .insert(users)
      .values({ phoneNumber, role: "customer" })
      .onConflictDoNothing({ target: users.phoneNumber });
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.phoneNumber, phoneNumber))
      .limit(1);

    if (!user || user.role !== "customer") {
      return c.json({ error: "Invalid or expired OTP" }, 400);
    }

    return c.json(await setSession(c, user));
  },
);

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

    return c.json(await setSession(c, user));
  },
);

export default authRouter;
