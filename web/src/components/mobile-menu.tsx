"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Compass, LayoutDashboard, LogIn, LogOut, Map, Menu, Mountain, Plane, Route, Store, UserRound, Users, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { WhatsAppButton } from "@/components/whatsapp";
import { CurrencyPicker } from "@/components/currency";

export type HeaderUser = { name: string | null; role: "TOURIST" | "VENDOR" | "ADMIN" } | null;

const LINKS = [
  { href: "/tours", label: "Tours", icon: Compass },
  { href: "/destinations", label: "Destinations", icon: Map },
  { href: "/experiences", label: "Experiences", icon: Mountain },
  { href: "/transfers", label: "Airport transfers", icon: Plane },
  { href: "/plan-trip", label: "Plan a trip", icon: Route },
  { href: "/about", label: "About us", icon: Users },
];

/**
 * ☰ menu for phones and tablets: a side sheet built on the native <dialog>
 * element, which traps focus, closes on Esc and hides the page from screen
 * readers while open.
 */
export function MobileMenu({ user, signOutAction }: { user: HeaderUser; signOutAction?: () => Promise<void> }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  // Stop the page behind from scrolling while the menu is open.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [open]);

  function show() {
    dialogRef.current?.showModal();
    setOpen(true);
  }
  function close() {
    dialogRef.current?.close();
  }

  const linkClass =
    "flex items-center gap-3 rounded-2xl px-4 py-3.5 text-lg font-semibold text-brand-900 transition hover:bg-brand-50";

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-brand-900 transition hover:bg-brand-50 lg:hidden"
      >
        <Menu className="size-6" />
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClose={() => setOpen(false)}
        // A click on the backdrop lands on the <dialog> itself.
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-0 ml-auto h-dvh max-h-none w-[min(88vw,380px)] max-w-none bg-sand-50 p-0 text-ink shadow-2xl backdrop:bg-brand-950/50 backdrop:backdrop-blur-sm open:animate-[sheet-in_260ms_cubic-bezier(0.22,1,0.36,1)]"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-ink/5 bg-white px-5 py-2">
            <Logo className="h-11 w-auto" link={false} />
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="flex size-11 items-center justify-center rounded-full transition hover:bg-brand-50"
            >
              <X className="size-6" />
            </button>
          </div>

          <nav aria-label="Main" className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-1">
              {LINKS.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link href={href} onClick={close} className={linkClass}>
                    <Icon className="size-5 text-brand-500" /> {label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center justify-between rounded-2xl bg-sand-50 px-4 py-2">
              <span className="shrink-0 whitespace-nowrap text-sm text-ink/60">Show prices in</span>
              <CurrencyPicker />
            </div>

            <div className="my-4 border-t border-ink/5" />

            <ul className="space-y-1">
              {user ? (
                <>
                  {/* Admins have no customer dashboard: their home is the admin panel. */}
                  {user.role !== "ADMIN" && (
                    <li>
                      <Link href="/account" onClick={close} className={linkClass}>
                        <UserRound className="size-5 text-brand-500" /> {user.name ?? "My account"}
                      </Link>
                    </li>
                  )}
                  {user.role === "ADMIN" && (
                    <li>
                      <Link href="/admin" onClick={close} className={linkClass}>
                        <LayoutDashboard className="size-5 text-brand-500" /> Admin panel
                      </Link>
                    </li>
                  )}
                  {user.role === "VENDOR" && (
                    <li>
                      <Link href="/vendor" onClick={close} className={linkClass}>
                        <Store className="size-5 text-brand-500" /> Vendor
                      </Link>
                    </li>
                  )}
                  {signOutAction && (
                    <li>
                      <form action={signOutAction}>
                        <button type="submit" className={`${linkClass} w-full font-medium text-ink/60`}>
                          <LogOut className="size-5" /> Sign out
                        </button>
                      </form>
                    </li>
                  )}
                </>
              ) : (
                <li>
                  <Link href="/sign-in" onClick={close} className={linkClass}>
                    <LogIn className="size-5 text-brand-500" /> Sign in
                    <span className="ml-auto text-sm font-normal text-ink/50">See your bookings</span>
                  </Link>
                </li>
              )}
            </ul>
          </nav>

          <div className="space-y-3 border-t border-ink/5 bg-white p-4">
            <Link
              href="/tours"
              onClick={close}
              className="flex w-full items-center justify-center rounded-full bg-coral-500 px-5 py-3.5 font-semibold text-white transition hover:bg-coral-600"
            >
              Book a tour
            </Link>
            <WhatsAppButton variant="outline" label="Chat with us on WhatsApp" className="w-full rounded-full! py-3!" />
          </div>
        </div>
      </dialog>
    </>
  );
}
