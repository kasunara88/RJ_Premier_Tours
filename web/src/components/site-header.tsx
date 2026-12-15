import Link from "next/link";
import { signOut } from "@/auth";
import { getSession } from "@/lib/session";
import { Logo } from "@/components/logo";
import { BookNowButton } from "@/components/book-now-button";
import { MobileMenu, type HeaderUser } from "@/components/mobile-menu";
import { AccountMenu } from "@/components/account-menu";
import { CurrencyPicker } from "@/components/currency-picker";

// `wide`: only on wide screens (xl+); below that it's in the footer and the phone menu.
const NAV = [
  { href: "/tours", label: "Tours" },
  { href: "/destinations", label: "Destinations" },
  { href: "/experiences", label: "Experiences" },
  { href: "/transfers", label: "Transfers" },
  { href: "/plan-trip", label: "Plan a trip" },
  { href: "/about", label: "About us", wide: true },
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
        <nav aria-label="Main" className="hidden min-w-0 items-center gap-0.5 lg:flex xl:gap-1">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className={`${n.wide ? "hidden xl:block" : ""} rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap text-ink/75 transition hover:bg-brand-50 hover:text-brand-700 xl:px-4`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <CurrencyPicker compact className="hidden lg:block" />
          <div className="hidden items-center text-sm font-medium whitespace-nowrap lg:flex">{account}</div>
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
      account={<span className="size-9 animate-pulse rounded-full bg-brand-50" />}
      menu={<span className="size-11 lg:hidden" aria-hidden />}
    />
  );
}

export async function SiteHeader() {
  const session = await getSession();
  const user: HeaderUser = session?.user ? { name: session.user.name ?? null, role: session.user.role } : null;

  const account = user ? (
    <AccountMenu user={user} signOutAction={signOutAction} />
  ) : (
    <Link href="/sign-in" className="rounded-full px-3 py-2 text-ink/75 transition hover:bg-brand-50 hover:text-brand-700">
      Sign in
    </Link>
  );

  return <Shell account={account} menu={<MobileMenu user={user} signOutAction={user ? signOutAction : undefined} />} />;
}
