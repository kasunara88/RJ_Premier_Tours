"use client";

import { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import { ChevronDown } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { currencies, DEFAULT_CURRENCY, fallbackRates, isCurrency, type CurrencyCode, type Rates } from "@/config/currencies";

/*
 * Display currency. The guest's choice lives in localStorage (and a cookie, for
 * later server use). Pages are rendered in US$ and switch after loading, so
 * cached pages stay fast. Prices are still charged in the tour's own currency.
 */

const KEY = "rj-currency";
const EVENT = "rj-currency-change";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readChoice(): CurrencyCode {
  try {
    const v = localStorage.getItem(KEY);
    return isCurrency(v) ? v : DEFAULT_CURRENCY;
  } catch {
    return DEFAULT_CURRENCY;
  }
}

export function setCurrency(code: CurrencyCode) {
  try {
    localStorage.setItem(KEY, code);
  } catch {
    /* private mode: choice lasts for this page only */
  }
  document.cookie = `${KEY}=${code}; path=/; max-age=31536000; samesite=lax`;
  window.dispatchEvent(new Event(EVENT));
}

const RatesContext = createContext<Rates>(fallbackRates);

export function CurrencyProvider({ rates, children }: { rates: Rates; children: React.ReactNode }) {
  return <RatesContext.Provider value={rates}>{children}</RatesContext.Provider>;
}

const serverChoice = (): CurrencyCode => DEFAULT_CURRENCY;

export function useCurrency(): CurrencyCode {
  return useSyncExternalStore<CurrencyCode>(subscribe, readChoice, serverChoice);
}

/**
 * Returns a function that formats an amount (in the tour's own currency) in the
 * guest's chosen currency. Converted amounts are rounded: they're estimates.
 */
export function useMoney() {
  const chosen = useCurrency();
  const rates = useContext(RatesContext);
  const format = useCallback(
    (amount: number, from: string = DEFAULT_CURRENCY) => {
      const source = isCurrency(from) ? from : null;
      if (!source || chosen === source) return formatPrice(amount, from);
      const usd = amount / rates.perUsd[source];
      return formatPrice(Math.round(usd * rates.perUsd[chosen]), chosen);
    },
    [chosen, rates],
  );
  return { format, chosen, converting: (from: string = DEFAULT_CURRENCY) => chosen !== from };
}

/** A price in the guest's chosen currency. */
export function Money({ amount, currency = DEFAULT_CURRENCY }: { amount: number; currency?: string }) {
  const { format } = useMoney();
  return <>{format(amount, currency)}</>;
}

/** "Prices shown in EUR are estimates. You pay US$70." Only when converting. */
export function ChargedIn({ amount, currency = DEFAULT_CURRENCY, className = "" }: { amount?: number; currency?: string; className?: string }) {
  const { converting, chosen } = useMoney();
  if (!converting(currency)) return null;
  return (
    <p className={`text-xs text-ink/55 ${className}`}>
      Prices in {chosen} are estimates. You pay in {currency}
      {amount !== undefined && <>: <span className="font-semibold">{formatPrice(amount, currency)}</span></>}.
    </p>
  );
}

/** Small currency dropdown (native select: works everywhere, easy on phones). */
/** `className` sets display too (default "inline-flex"), e.g. "hidden lg:inline-flex". */
export function CurrencyPicker({ className = "inline-flex", dark = false, compact = false }: {
  className?: string;
  dark?: boolean;
  /** Codes only ("JPY"), for the tight desktop header. */
  compact?: boolean;
}) {
  const chosen = useCurrency();
  return (
    <label className={`relative items-center ${className}`}>
      <span className="sr-only">Show prices in</span>
      <select
        value={chosen}
        onChange={(e) => isCurrency(e.target.value) && setCurrency(e.target.value)}
        className={`cursor-pointer appearance-none rounded-full py-1.5 pr-7 pl-3 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
          dark ? "bg-white/10 text-white hover:bg-white/15" : "bg-transparent text-ink/75 hover:bg-brand-50 hover:text-brand-700"
        }`}
      >
        {currencies.map((c) => (
          <option key={c.code} value={c.code} className="text-ink" title={c.label}>
            {compact ? c.code : `${c.code} · ${c.label}`}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden className={`pointer-events-none absolute right-2 size-3.5 ${dark ? "text-white/70" : "text-ink/45"}`} />
    </label>
  );
}
