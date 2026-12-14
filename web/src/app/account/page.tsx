import type { Metadata } from "next";
import { requireUser } from "@/lib/auth-guards";

// Waits for the login check before rendering, so private content never flashes.
export const instant = false;

export const metadata: Metadata = { title: "My account" };

export default async function AccountPage() {
  const user = await requireUser("/account");

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
      <h1 className="font-display text-3xl text-brand-700">Hello, {user.name ?? user.email}</h1>
      <p className="mt-2 text-ink/70">Your bookings and wishlist will appear here.</p>
    </main>
  );
}
