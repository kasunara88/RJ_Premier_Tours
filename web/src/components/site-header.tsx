import Link from "next/link";
import { LogOut, UserRound } from "lucide-react";
import { signOut } from "@/auth";
import { getSession } from "@/lib/session";
import { Logo } from "@/components/logo";
import { BookNowButton } from "@/components/book-now-button";
import { MobileMenu, type HeaderUser } from "@/components/mobile-menu";

const NAV = [
  { href: "/tours", label: "Tours" },
  { href: "/destinations", label: "Destinations" },
  { href: "/experiences", label: "Experiences" },
  { href: "/transfers", label: "Transfers" },
  { href: "/plan-trip", label: "Plan a trip" },
  { href: "/about", label: "About us" },
];

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/" });
}

/**
 * Frosted bar that stays at the top while scrolling.
 * Desktop: logo · menu · account link · Book now.
 * Phone/tablet: logo · Book · ☰ (menu, account and WhatsApp inside).
 */
function Shell({ account, menu }: { account: React.ReactNode; menu: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/70">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:gap-6 sm:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-ink/75 transition hover:bg-brand-50 hover:text-brand-700">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <div className="hidden items-center gap-1 text-sm font-medium lg:flex">{account}</div>
          <BookNowButton />
          {menu}
        </div>
      </div>
    </header>
  );
}

/** Shown instantly while the signed-in state loads; Book now works straight away. */
export function SiteHeaderSkeleton() {
  return (
    <Shell
      account={<span className="h-5 w-14 animate-pulse rounded-full bg-brand-50" />}
      menu={<span className="size-11 lg:hidden" aria-hidden />}
    />
  );
}

export async function SiteHeader() {
  const session = await getSession();
  const user: HeaderUser = session?.user ? { name: session.user.name ?? null, role: session.user.role } : null;

  const account = user ? (
    <>
      {user.role === "ADMIN" && (
        <Link href="/admin" className="rounded-full px-3 py-2 text-ink/75 hover:bg-brand-50 hover:text-brand-700">Admin</Link>
      )}
      {user.role === "VENDOR" && (
        <Link href="/vendor" className="rounded-full px-3 py-2 text-ink/75 hover:bg-brand-50 hover:text-brand-700">Vendor</Link>
      )}
      <Link href="/account" className="flex items-center gap-1.5 rounded-full px-3 py-2 text-ink/75 hover:bg-brand-50 hover:text-brand-700">
        <UserRound className="size-4" /> {user.name ?? "My account"}
      </Link>
      <form action={signOutAction}>
        <button type="submit" aria-label="Sign out" title="Sign out"
          className="flex size-9 items-center justify-center rounded-full text-ink/50 hover:bg-brand-50 hover:text-ink">
          <LogOut className="size-4" />
        </button>
      </form>
    </>
  ) : (
    <Link href="/sign-in" className="rounded-full px-3 py-2 text-ink/75 transition hover:bg-brand-50 hover:text-brand-700">
      Sign in
    </Link>
  );

  return <Shell account={account} menu={<MobileMenu user={user} signOutAction={user ? signOutAction : undefined} />} />;
}
