"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { countries, isCountryCode, type CountryCode } from "@/config/countries";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/whatsapp";

/*
 * The country a guest is looking at. Set by the pages they open (a country
 * page, a tour, a place) and remembered in localStorage for the next visit.
 * Pages are cached without it; the menu follows it after loading. Nothing on
 * the site depends on it: every page also works with no country chosen.
 */

const KEY = "rj-country";
const EVENT = "rj-country-change";
const ALL = Object.values(countries);

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readChoice(): CountryCode | null {
  try {
    const v = localStorage.getItem(KEY);
    return isCountryCode(v) ? v : null;
  } catch {
    return null;
  }
}

export function useCountry(): CountryCode | null {
  return useSyncExternalStore<CountryCode | null>(subscribe, readChoice, () => null);
}

/** Put on a page that belongs to one country: the menu then follows it. */
export function RememberCountry({ code }: { code: string | undefined }) {
  useEffect(() => {
    if (!isCountryCode(code) || readChoice() === code) return;
    try {
      localStorage.setItem(KEY, code);
    } catch {
      return; // private mode: the menu stays general
    }
    window.dispatchEvent(new Event(EVENT));
  }, [code]);
  return null;
}

/** Where the main menu links go for the chosen country. */
function navFor(country: CountryCode | null) {
  const q = country ? `?country=${country}` : "";
  return [
    { key: "tours", href: `/tours${q}`, label: "Tours" },
    { key: "destinations", href: country ? `/destinations#country-${country}` : "/destinations", label: "Destinations" },
    { key: "experiences", href: "/experiences", label: "Experiences" },
    // Airport transfers run in Sri Lanka only for now.
    ...(!country || countries[country].hasTransfers ? [{ key: "transfers", href: "/transfers", label: "Transfers" }] : []),
    { key: "plan", href: `/plan-trip${q}`, label: "Plan a trip" },
    { key: "about", href: "/about", label: "About us" },
  ];
}

export const useNav = () => navFor(useCountry());

// Only on wide screens (xl+): no room below that. Both are also in the footer and the phone menu.
const WIDE_ONLY = ["experiences", "about"];

/** Desktop menu links. */
export function HeaderNav() {
  return (
    <nav aria-label="Main" className="hidden min-w-0 items-center gap-0.5 lg:flex">
      {useNav().map((n) => (
        <Link key={n.key} href={n.href}
          className={`${WIDE_ONLY.includes(n.key) ? "hidden xl:block" : ""} rounded-full px-2.5 py-2 text-sm font-medium whitespace-nowrap text-ink/75 transition hover:bg-brand-50 hover:text-brand-700 xl:px-3`}>
          {n.label}
        </Link>
      ))}
    </nav>
  );
}

/**
 * Country switch: plain links to /sri-lanka and /japan, the chosen one marked.
 * "header": small flags. "menu": two large buttons for the phone menu.
 */
export function CountrySwitch({ variant = "header", className = "", onPick }: {
  variant?: "header" | "menu";
  className?: string;
  onPick?: () => void;
}) {
  const chosen = useCountry();
  if (variant === "menu") {
    return (
      <div className={className}>
        <p id="menu-country" className="px-1 text-sm text-ink/60">Where are you going?</p>
        <ul aria-labelledby="menu-country" className="mt-2 grid grid-cols-2 gap-2">
          {ALL.map((c) => (
            <li key={c.code}>
              <Link href={`/${c.slug}`} onClick={onPick} aria-current={chosen === c.code ? "true" : undefined}
                className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-3 font-semibold ring-1 transition ${
                  chosen === c.code ? "bg-brand-900 text-white ring-brand-900" : "bg-white text-brand-900 ring-ink/10 hover:bg-brand-50"
                }`}>
                <span aria-hidden>{c.flag}</span> {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <ul aria-label="Choose a country" className={`items-center gap-0.5 rounded-full bg-brand-50 p-0.5 ${className}`}>
      {ALL.map((c) => (
        <li key={c.code}>
          <Link href={`/${c.slug}`} aria-label={c.name} title={c.name} aria-current={chosen === c.code ? "true" : undefined}
            className={`grid h-8 w-9 place-items-center rounded-full text-base leading-none transition focus-visible:opacity-100 ${
              chosen === c.code ? "bg-white shadow-sm ring-1 ring-brand-500/40" : "opacity-55 hover:opacity-100"
            }`}>
            <span aria-hidden>{c.flag}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Round chat button fixed to the corner of every page. Goes to the chosen country's number. */
export function FloatingWhatsApp() {
  const href = whatsappLink(undefined, useCountry());
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with RJ Global Travels on WhatsApp"
      className="group fixed bottom-24 right-4 z-30 flex items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-white shadow-lg transition hover:bg-[#1ebe5b] lg:bottom-6 lg:right-6"
    >
      <WhatsAppIcon className="size-7" />
      <span className="hidden pr-1 font-semibold lg:group-hover:inline">Chat with us</span>
    </a>
  );
}
