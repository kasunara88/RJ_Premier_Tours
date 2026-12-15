"use server";

import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { decoyHash, verifyPassword } from "@/lib/password";

/**
 * Team sign-in with email + password, for ADMIN accounts only.
 *
 * Auth.js's Credentials provider can't be used with database sessions, so this
 * does what Auth.js does after any sign-in: it creates a Session row and sets
 * Auth.js's own session cookie. From then on `auth()`, role checks and sign-out
 * work exactly as for Google or email-link sign-in.
 *
 * Accounts can only be created from the terminal (npm run set-password); there
 * is no public sign-up.
 */

const MAX_FAILED = 5;
const LOCK_MINUTES = 15;
const SESSION_DAYS = 30; // same as session.maxAge in src/auth.ts

export type PasswordSignInState = { error?: string; email?: string };

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
  callbackUrl: z.string().max(500).optional(),
});

/** Only same-site paths, so the form can't be used to bounce people to another website. */
function safeRedirect(url: string | undefined) {
  return url && url.startsWith("/") && !url.startsWith("//") && !url.startsWith("/\\") ? url : "/admin";
}

const WRONG = "That email and password don't match a team account.";

export async function signInWithPassword(_prev: PasswordSignInState, formData: FormData): Promise<PasswordSignInState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    callbackUrl: formData.get("callbackUrl") ?? undefined,
  });
  const typedEmail = String(formData.get("email") ?? "").slice(0, 200);
  if (!parsed.success) return { error: "Please enter your email and password.", email: typedEmail };
  const { email, password, callbackUrl } = parsed.data;

  const user = await db.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
    select: { id: true, role: true, passwordHash: true, failedLogins: true, lockedUntil: true },
  });

  if (user?.lockedUntil && user.lockedUntil > new Date()) {
    const mins = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
    return { error: `Too many wrong tries. Please wait ${mins} minute${mins === 1 ? "" : "s"} and try again.`, email };
  }

  // Always run one hash check, even for unknown emails, so response time doesn't reveal which emails exist.
  const ok = await verifyPassword(password, user?.passwordHash ?? (await decoyHash()));

  if (!user || !user.passwordHash || !ok) {
    if (user?.passwordHash) {
      const failed = user.failedLogins + 1;
      await db.user.update({
        where: { id: user.id },
        data:
          failed >= MAX_FAILED
            ? { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) }
            : { failedLogins: failed },
      });
      if (failed >= MAX_FAILED) {
        return { error: `Too many wrong tries. Please wait ${LOCK_MINUTES} minutes and try again.`, email };
      }
    }
    return { error: WRONG, email };
  }

  // The password is right, but only admins may use password sign-in.
  if (user.role !== "ADMIN") return { error: WRONG, email };

  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const sessionToken = randomBytes(32).toString("hex");
  await db.$transaction([
    db.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null } }),
    db.session.create({ data: { sessionToken, userId: user.id, expires } }),
  ]);

  // Same cookie Auth.js reads: "__Secure-" prefix and Secure flag on https.
  const proto = (await headers()).get("x-forwarded-proto");
  const secure = (process.env.AUTH_URL ?? "").startsWith("https:") || proto === "https";
  (await cookies()).set(`${secure ? "__Secure-" : ""}authjs.session-token`, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure,
    expires,
  });

  redirect(safeRedirect(callbackUrl));
}
