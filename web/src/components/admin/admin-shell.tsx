"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarCheck,
  CalendarOff,
  CarFront,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Star,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/logo";

export type AdminCounts = { bookings: number; transfers: number; trips: number };
export type AdminUser = { name: string | null; email: string | null };

type NavItem = { href: string; label: string; icon: LucideIcon; count?: keyof AdminCounts };

const NAV: { title: string; items: NavItem[] }[] = [
  { title: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }] },
  {
    title: "Operations",
    items: [
      { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck, count: "bookings" },
      { href: "/admin/blocked-dates", label: "Block dates", icon: CalendarOff },
      { href: "/admin/transfers", label: "Airport transfers", icon: CarFront, count: "transfers" },
      { href: "/admin/trip-requests", label: "Trip requests", icon: Map, count: "trips" },
    ],
  },
  { title: "Guests", items: [{ href: "/admin/reviews", label: "Reviews", icon: Star }] },
];

/** The admin app frame: a dark sidebar (a slide-in drawer on phones) and a slim top bar. */
export function AdminShell({
  counts,
  user,
  signOut,
  today,
  children,
}: {
  /** e.g. "Tuesday 15 December", from the server so it matches Sri Lanka time. */
  today: string;
  counts: AdminCounts;
  user: AdminUser;
  signOut: () => Promise<void>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const current = NAV.flatMap((g) => g.items).find((i) => isActive(pathname, i.href));

  // Close the drawer after navigating (reset during render, not in an effect), and with Escape.
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pt-5 pb-6">
        <Link href="/admin" className="flex items-center gap-3">
          <span className="rounded-xl bg-white px-2 py-1"><Logo link={false} className="h-8 w-auto" /></span>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">Admin</span>
        </Link>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 lg:hidden">
          <X className="size-5" />
        </button>
      </div>

      <nav aria-label="Admin" className="flex-1 space-y-6 overflow-y-auto px-3">
        {NAV.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/35">{group.title}</p>
            <ul className="space-y-1">
              {group.items.map(({ href, label, icon: Icon, count }) => {
                const active = isActive(pathname, href);
                const n = count ? counts[count] : 0;
                return (
                  <li key={href}>
                    <Link href={href} aria-current={active ? "page" : undefined}
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white"
                      }`}>
                      {active && <span aria-hidden className="absolute top-2 bottom-2 left-0 w-1 rounded-full bg-gold-300 motion-safe:animate-[grow-y_0.25s_ease-out]" />}
                      <Icon className={`size-[18px] ${active ? "text-gold-300" : "text-white/45 group-hover:text-white/80"}`} />
                      <span className="flex-1">{label}</span>
                      {n > 0 && (
                        <span className="min-w-6 rounded-full bg-coral-500 px-1.5 py-0.5 text-center text-[11px] font-bold text-white tabular-nums" aria-label={`${n} waiting`}>
                          {n}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-1 border-t border-white/10 p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/65 transition hover:bg-white/5 hover:text-white">
          <ExternalLink className="size-[18px] text-white/45" /> View website
        </Link>
        <div className="flex items-center gap-3 rounded-xl px-3 py-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-300 to-coral-400 text-sm font-bold text-brand-950">
            {initials(user)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">{user.name ?? "Admin"}</span>
            <span className="block truncate text-xs text-white/45">{user.email}</span>
          </span>
          <form action={signOut}>
            <button aria-label="Sign out" title="Sign out" className="rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#f4f6f8] lg:pl-64">
      {/* Sidebar: fixed on desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-brand-950 lg:block">{sidebar}</aside>

      {/* Drawer on phones and tablets */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-brand-950/50 backdrop-blur-sm transition-opacity ${open ? "opacity-100" : "opacity-0"}`} />
        <aside className={`absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-brand-950 shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "-translate-x-full"}`}>
          {sidebar}
        </aside>
      </div>

      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ink/5 bg-white/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="-ml-1 rounded-lg p-2 text-ink/70 hover:bg-ink/5 lg:hidden">
          <Menu className="size-5" />
        </button>
        <p className="text-sm text-ink/45">
          RJ Global Travels <span className="mx-1.5 text-ink/25">/</span>
          <span className="font-semibold text-ink">{current?.label ?? "Admin"}</span>
        </p>
        <p className="ml-auto hidden text-sm text-ink/45 sm:block">{today}</p>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
    </div>
  );
}

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

function initials(user: AdminUser) {
  const source = user.name?.trim() || user.email || "A";
  const parts = source.split(/[\s@.]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "A") + (user.name ? (parts[1]?.[0] ?? "") : "")).toUpperCase();
}
