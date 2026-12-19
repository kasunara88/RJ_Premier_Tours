import { getCountry } from "@/config/countries";
import { hotelLevels, labelOf, tripBudgets, tripInterests, tripPaces } from "@/config/trip-planner";

/** The parts of a trip request needed to describe it (shared by browser and server). */
export type TripSummaryInput = {
  country: string;
  startDate?: string | null; // "YYYY-MM-DD"
  endDate?: string | null;
  travelMonth?: string | null; // "YYYY-MM"
  nights?: number | null;
  adults: number;
  children: number;
  childAges?: string | null;
  places: string[];
  suggestPlaces: boolean;
  interests: string[];
  hotelLevel: string;
  pace: string;
  budget?: string | null;
};

const dayFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthFmt = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export const formatTripDay = (key: string) => dayFmt.format(new Date(`${key}T00:00:00Z`));
export const formatTripMonth = (key: string) => monthFmt.format(new Date(`${key}-01T00:00:00Z`));

export function nightsBetween(start: string, end: string) {
  return Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000);
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** "12 Mar 2027 – 24 Mar 2027 (12 nights)" or "March 2027, about 10 nights". */
export function describeWhen(t: TripSummaryInput) {
  if (t.startDate && t.endDate) {
    return `${formatTripDay(t.startDate)} – ${formatTripDay(t.endDate)} (${plural(nightsBetween(t.startDate, t.endDate), "night")})`;
  }
  if (t.travelMonth) return `${formatTripMonth(t.travelMonth)}${t.nights ? `, about ${plural(t.nights, "night")}` : ""}`;
  return "";
}

export function describeWho(t: TripSummaryInput) {
  const parts = [plural(t.adults, "adult")];
  if (t.children > 0) parts.push(`${plural(t.children, "child", "children")}${t.childAges ? ` (ages ${t.childAges})` : ""}`);
  return parts.join(", ");
}

export function describeWhere(t: TripSummaryInput) {
  const country = getCountry(t.country).name;
  const list = t.places.join(", ");
  if (t.suggestPlaces) return `${country}: ${list ? `${list}, plus your suggestions` : "not sure yet, please suggest"}`;
  return list ? `${country}: ${list}` : country;
}

export const describeInterests = (t: TripSummaryInput) => t.interests.map((i) => labelOf(tripInterests, i)).join(", ");

/** The ready-written WhatsApp message a traveller can send after the form. */
export function tripWhatsAppMessage(t: TripSummaryInput & { reference: string; name: string }) {
  const lines = [
    "Hi RJ Global Travels 👋",
    "I just sent a trip request:",
    "",
    `🎫 *${t.reference}*`,
    `📅 ${describeWhen(t)}`,
    `👥 ${describeWho(t)}`,
    `📍 ${describeWhere(t) || "Open to ideas"}`,
  ];
  const interests = describeInterests(t);
  if (interests) lines.push(`✨ ${interests}`);
  lines.push(`🏨 ${labelOf(hotelLevels, t.hotelLevel)} · 🚶 ${labelOf(tripPaces, t.pace)}`);
  if (t.budget) lines.push(`💵 Budget per person: ${labelOf(tripBudgets, t.budget)}`);
  lines.push("", `Thanks, ${t.name.split(" ")[0]} 🙏`);
  return lines.join("\n");
}
