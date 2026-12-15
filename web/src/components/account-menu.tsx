"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LayoutDashboard, LogOut, Store, UserRound } from "lucide-react";
import type { HeaderUser } from "@/components/mobile-menu";

/** Desktop header: one round account button with a small menu (account, admin, sign out). */
export function AccountMenu({ user, signOutAction }: { user: NonNullable<HeaderUser>; signOutAction: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on a click outside or Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const initial = (user.name?.trim()[0] ?? "").toUpperCase();
  const item = "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink/80 transition hover:bg-brand-50 hover:text-brand-700";

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu"
        aria-label="Your account" title={user.name ?? "Your account"}
        className={`flex items-center gap-1 rounded-full p-1 pr-2 transition hover:bg-brand-50 ${open ? "bg-brand-50" : ""}`}>
        <span className="grid size-8 place-items-center rounded-full bg-brand-700 text-sm font-semibold text-white">
          {initial || <UserRound className="size-4" />}
        </span>
        <ChevronDown className={`size-4 text-ink/50 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-60 origin-top-right rounded-2xl bg-white p-2 shadow-xl ring-1 ring-ink/5 motion-safe:animate-[pop_0.18s_ease-out]">
          <p className="truncate px-3 pt-1.5 pb-2 text-xs text-ink/50">
            Signed in{user.name ? <> as <span className="font-semibold text-ink/80">{user.name}</span></> : null}
          </p>
          {/* Admins have no customer dashboard: their home is the admin panel. */}
          {user.role !== "ADMIN" && (
            <Link href="/account" role="menuitem" onClick={() => setOpen(false)} className={item}>
              <UserRound className="size-4" /> My account
            </Link>
          )}
          {user.role === "ADMIN" && (
            <Link href="/admin" role="menuitem" onClick={() => setOpen(false)} className={item}>
              <LayoutDashboard className="size-4" /> Admin panel
            </Link>
          )}
          {user.role === "VENDOR" && (
            <Link href="/vendor" role="menuitem" onClick={() => setOpen(false)} className={item}>
              <Store className="size-4" /> Vendor area
            </Link>
          )}
          <form action={signOutAction} className="mt-1 border-t border-ink/5 pt-1">
            <button type="submit" role="menuitem" className={`${item} w-full`}>
              <LogOut className="size-4" /> Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
