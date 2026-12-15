import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { currencies, fallbackRates, type CurrencyCode, type Rates } from "@/config/currencies";

/**
 * Daily exchange rates from the European Central Bank, via Frankfurter
 * (free, no key, no guest data sent). Cached for hours; falls back to
 * fixed rates if the service is down.
 */
export async function getRates(): Promise<Rates> {
  "use cache";
  cacheLife("hours");
  cacheTag("exchange-rates");

  const symbols = currencies.map((c) => c.code).filter((c) => c !== "USD").join(",");
  try {
    const res = await fetch(`https://api.frankfurter.dev/v1/latest?base=USD&symbols=${symbols}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`rates ${res.status}`);
    const data = (await res.json()) as { date?: string; rates?: Record<string, number> };
    const perUsd = { ...fallbackRates.perUsd, USD: 1 } as Record<CurrencyCode, number>;
    for (const c of currencies) {
      const r = data.rates?.[c.code];
      if (typeof r === "number" && r > 0) perUsd[c.code] = r;
    }
    return { date: data.date ?? null, perUsd };
  } catch (e) {
    console.warn("Exchange rates unavailable, using fallback rates:", e instanceof Error ? e.message : e);
    return fallbackRates;
  }
}
