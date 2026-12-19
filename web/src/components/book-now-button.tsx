"use client";

import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { useNav } from "@/components/country";
import { requestOpenBooking } from "@/lib/booking-events";

/**
 * The header's main call to action.
 * On a tour page it opens the booking sheet (or, if the tour has no open
 * dates, scrolls to the #book panel); everywhere else it opens /tours.
 * Works without JavaScript as a plain link to /tours.
 */
export function BookNowButton({ className = "" }: { className?: string }) {
  function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
    const panel = document.getElementById("book");
    if (!panel) return; // not a tour page: follow the link
    e.preventDefault();
    if (requestOpenBooking()) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    // Move focus to the panel so keyboard and screen-reader users land there too.
    if (!panel.hasAttribute("tabindex")) panel.setAttribute("tabindex", "-1");
    panel.focus({ preventScroll: true });
  }

  return (
    <Link
      href={useNav()[0].href}
      onClick={onClick}
      aria-label="Book now"
      className={`inline-flex shrink-0 items-center gap-2 rounded-full bg-coral-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-coral-600/30 transition hover:bg-coral-600 sm:px-5 ${className}`}
    >
      <CalendarCheck className="size-4" aria-hidden />
      <span>
        Book<span className="hidden sm:inline"> now</span>
      </span>
    </Link>
  );
}
