/** Tours without a price yet are shown as "Price on request": guests ask on WhatsApp instead of booking. */
export const isOnRequest = (tour: { basePrice: number }) => tour.basePrice <= 0;

export function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h >= 24) {
    const d = Math.round(h / 24);
    return `${d} day${d > 1 ? "s" : ""}`;
  }
  return m ? `${h} h ${m} min` : `${h} hour${h > 1 ? "s" : ""}`;
}

/** "Tue 16 Dec" in the tour's own time zone. */
export function formatDay(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone }).format(date);
}

/** "05:00" in the tour's own time zone. */
export function formatTime(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone }).format(date);
}

/** "2026-12-16" — the calendar date of an instant in the given time zone. */
export function localDateKey(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone }).format(date);
}
