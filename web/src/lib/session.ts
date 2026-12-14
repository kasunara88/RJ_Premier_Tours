import "server-only";
import { connection } from "next/server";
import { auth } from "@/auth";

/**
 * Use this instead of calling `auth()` directly in Server Components.
 * `connection()` tells Next.js the result depends on the incoming request, so
 * it is never baked into the prerendered static shell (Cache Components).
 */
export async function getSession() {
  await connection();
  return auth();
}
