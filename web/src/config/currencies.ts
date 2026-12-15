/**
 * Currencies guests can pick to SEE prices in. Bookings are still priced and
 * paid in each tour's own currency (US$ today); other currencies are estimates
 * from the European Central Bank's daily rates.
 */
export const DEFAULT_CURRENCY = "USD";

export const currencies = [
  { code: "USD", label: "US dollar" },
  { code: "EUR", label: "Euro" },
  { code: "GBP", label: "British pound" },
  { code: "JPY", label: "Japanese yen" },
  { code: "AUD", label: "Australian dollar" },
  { code: "CAD", label: "Canadian dollar" },
  { code: "CHF", label: "Swiss franc" },
  { code: "CNY", label: "Chinese yuan" },
  { code: "INR", label: "Indian rupee" },
  { code: "SGD", label: "Singapore dollar" },
] as const;

export type CurrencyCode = (typeof currencies)[number]["code"];

export const isCurrency = (code: string | null | undefined): code is CurrencyCode =>
  !!code && currencies.some((c) => c.code === code);

/** Units of each currency per 1 US$. */
export type Rates = { date: string | null; perUsd: Record<CurrencyCode, number> };

/**
 * Used only if the live rates can't be fetched. Rough values (Dec 2026);
 * update now and then.
 */
export const fallbackRates: Rates = {
  date: null,
  perUsd: { USD: 1, EUR: 0.93, GBP: 0.78, JPY: 162, AUD: 1.54, CAD: 1.44, CHF: 0.87, CNY: 6.69, INR: 92, SGD: 1.3 },
};
