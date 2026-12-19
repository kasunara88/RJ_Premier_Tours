/**
 * Countries the business runs tours in. A place (Destination) belongs to one
 * country by its `country` code; tours and bookings follow their place.
 * A country only appears on the site once it has published tours.
 *
 * WhatsApp: each country can have its own number (e.g. your brother's for
 * Japan). Set it in .env; if it's missing, the main number is used.
 */
export type CountryCode = "LK" | "JP";

export type Country = {
  code: CountryCode;
  name: string;
  /** Its own home page: /sri-lanka, /japan. */
  slug: string;
  /** IANA time zone tour times are shown in. */
  timeZone: string;
  /** Used in "(Sri Lanka time)" notes. */
  timeLabel: string;
  /** Fixed UTC offset for times guests type in (no daylight saving in either country). */
  utcOffset: string;
  flag: string;
  /** Airport transfers offered here (shows "Transfers" in the menu). */
  hasTransfers: boolean;
};

export const countries: Record<CountryCode, Country> = {
  LK: { code: "LK", name: "Sri Lanka", slug: "sri-lanka", timeZone: "Asia/Colombo", timeLabel: "Sri Lanka time", utcOffset: "+05:30", flag: "🇱🇰", hasTransfers: true },
  JP: { code: "JP", name: "Japan", slug: "japan", timeZone: "Asia/Tokyo", timeLabel: "Japan time", utcOffset: "+09:00", flag: "🇯🇵", hasTransfers: false },
};

export const DEFAULT_COUNTRY: CountryCode = "LK";

export function getCountry(code: string | null | undefined): Country {
  return countries[(code ?? "") as CountryCode] ?? countries[DEFAULT_COUNTRY];
}

export const isCountryCode = (code: string | null | undefined): code is CountryCode => !!code && code in countries;

/** "(Japan time)" for a tour's time zone. */
export function timeLabelFor(timeZone: string) {
  return Object.values(countries).find((c) => c.timeZone === timeZone)?.timeLabel ?? "local time";
}

/** "Sri Lanka", "Sri Lanka & Japan", "Sri Lanka, Japan & …". */
export function joinCountryNames(codes: string[]) {
  const names = codes.map((c) => getCountry(c).name);
  if (names.length <= 1) return names[0] ?? countries[DEFAULT_COUNTRY].name;
  return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
}

/** Today's date (YYYY-MM-DD) in a country. */
export function todayIn(code: string | null | undefined) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: getCountry(code).timeZone }).format(new Date());
}
