import Link from "next/link";
import { LogOut, UserRound } from "lucide-react";
import { signOut } from "@/auth";
import { getSession } from "@/lib/session";

/** Shown instantly while the signed-in state loads. */
export function SiteHeaderSkeleton() {
  return (
    <header className="border-b border-brand-100 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <span className="font-display text-xl text-brand-700">
          RJ Premier <span className="text-gold-500">Tours</span>
        </span>
        <span className="h-9 w-20 animate-pulse rounded-lg bg-brand-50" />
      </div>
    </header>
  );
}

export async function SiteHeader() {
  const user = (await getSession())?.user;

  return (
    <header className="border-b border-brand-100 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-xl text-brand-700">
          RJ Premier <span className="text-gold-500">Tours</span>
        </Link>

        {user ? (
          <div className="flex items-center gap-4 text-sm">
            {user.role === "ADMIN" && (
              <Link href="/admin" className="hover:text-brand-500">Admin</Link>
            )}
            {user.role === "VENDOR" && (
              <Link href="/vendor" className="hover:text-brand-500">Vendor</Link>
            )}
            <Link href="/account" className="flex items-center gap-1 hover:text-brand-500">
              <UserRound className="size-4" /> {user.name ?? "My account"}
            </Link>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button type="submit" className="flex items-center gap-1 text-ink/60 hover:text-ink">
                <LogOut className="size-4" /> Sign out
              </button>
            </form>
          </div>
        ) : (
          <Link
            href="/sign-in"
            className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-900"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
