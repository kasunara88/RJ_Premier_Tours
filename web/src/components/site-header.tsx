import Link from "next/link";
import { LogOut, UserRound } from "lucide-react";
import { signOut } from "@/auth";
import { getSession } from "@/lib/session";
import { Logo } from "@/components/logo";

const NAV = [
  { href: "/tours", label: "Tours" },
  { href: "/#destinations", label: "Destinations" },
  { href: "/#experiences", label: "Experiences" },
  { href: "/#guide", label: "Your guide" },
];

/** Frosted glass bar that stays at the top while scrolling. */
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/70">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-2 sm:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-ink/75 transition hover:bg-brand-50 hover:text-brand-700">
              {n.label}
            </Link>
          ))}
        </nav>
        {children}
      </div>
    </header>
  );
}

/** Shown instantly while the signed-in state loads. */
export function SiteHeaderSkeleton() {
  return (
    <Shell>
      <span className="h-10 w-24 animate-pulse rounded-full bg-brand-50" />
    </Shell>
  );
}

export async function SiteHeader() {
  const user = (await getSession())?.user;

  return (
    <Shell>
      {user ? (
        <div className="flex items-center gap-1 text-sm font-medium">
          {user.role === "ADMIN" && (
            <Link href="/admin" className="rounded-full px-3 py-2 hover:bg-brand-50">Admin</Link>
          )}
          {user.role === "VENDOR" && (
            <Link href="/vendor" className="rounded-full px-3 py-2 hover:bg-brand-50">Vendor</Link>
          )}
          <Link href="/account" className="flex items-center gap-1.5 rounded-full px-3 py-2 hover:bg-brand-50">
            <UserRound className="size-4" /> <span className="hidden sm:inline">{user.name ?? "My account"}</span>
          </Link>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button type="submit" aria-label="Sign out" className="flex items-center gap-1.5 rounded-full px-3 py-2 text-ink/60 hover:bg-brand-50 hover:text-ink">
              <LogOut className="size-4" /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </form>
        </div>
      ) : (
        <Link
          href="/sign-in"
          className="rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-900"
        >
          Sign in
        </Link>
      )}
    </Shell>
  );
}
