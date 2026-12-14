import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import type { Role } from "@/generated/prisma/enums";

/** Returns the signed-in user, or sends them to sign-in and back here afterwards. */
export async function requireUser(returnTo: string) {
  const session = await getSession();
  if (!session?.user) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent(returnTo)}`);
  }
  return session.user;
}

/** Like requireUser, but also checks the role. Admins can open every area. */
export async function requireRole(role: Role, returnTo: string) {
  const user = await requireUser(returnTo);
  if (user.role !== role && user.role !== "ADMIN") redirect("/");
  return user;
}
