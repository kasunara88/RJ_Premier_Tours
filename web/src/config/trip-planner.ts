/**
 * ─────────────────────────────────────────────────────────────────────
 *  "PLAN MY TRIP" FORM — edit the choices travellers see.
 * ─────────────────────────────────────────────────────────────────────
 *  Safe to change: add or remove places and interests, reword labels,
 *  change the reply promise. Keep each `value` short and never change
 *  a value that saved requests already use (rename the label instead).
 */

import type { CountryCode } from "@/config/countries";

export const tripPlanner = {
  /** Shown to travellers after they send the form. Only promise what you can keep. */
  replyWithinHours: 24,
  /** Spam guard: most requests one email address can send in 24 hours. */
  maxRequestsPerEmailPerDay: 3,
  /** Longest trip the form accepts, in nights. */
  maxNights: 60,
};

/** Places to tick in each country. Grouped by region so the list is easy to scan. */
export const tripPlaces: Record<CountryCode, { region: string; places: string[] }[]> = {
  LK: [
    { region: "Cultural Triangle", places: ["Sigiriya", "Dambulla", "Polonnaruwa", "Anuradhapura"] },
    { region: "Hill Country", places: ["Kandy", "Nuwara Eliya", "Ella", "Horton Plains"] },
    { region: "Wildlife", places: ["Yala", "Udawalawe", "Minneriya", "Wilpattu"] },
    { region: "South & West Coast", places: ["Galle", "Mirissa", "Bentota", "Hiriketiya"] },
    { region: "East & North", places: ["Trincomalee", "Pasikudah", "Arugam Bay", "Jaffna"] },
    { region: "City", places: ["Colombo"] },
  ],
  JP: [
    { region: "Kansai", places: ["Kyoto", "Osaka", "Nara", "Kobe", "Himeji"] },
    { region: "Tokyo & nearby", places: ["Tokyo", "Mount Fuji", "Hakone", "Nikko", "Kamakura"] },
    { region: "Japanese Alps", places: ["Kanazawa", "Takayama", "Shirakawa-go"] },
    { region: "West & North", places: ["Hiroshima", "Miyajima", "Fukuoka", "Sapporo"] },
  ],
};
export const placesIn = (country: CountryCode) => tripPlaces[country].flatMap((g) => g.places);

/** `only`: shown for that country. Without it, shown for both. */
export const tripInterests: readonly { value: string; label: string; emoji: string; only?: CountryCode }[] = [
  { value: "culture", label: "Culture & history", emoji: "🏛️" },
  { value: "wildlife", label: "Wildlife & safari", emoji: "🐘", only: "LK" },
  { value: "beaches", label: "Beaches & relaxing", emoji: "🏖️", only: "LK" },
  { value: "tea-hills", label: "Tea country & hiking", emoji: "🍃", only: "LK" },
  { value: "trains", label: "Scenic train rides", emoji: "🚂" },
  { value: "whales", label: "Whale watching", emoji: "🐋", only: "LK" },
  { value: "adventure", label: "Adventure & surfing", emoji: "🏄", only: "LK" },
  { value: "food", label: "Food & cooking", emoji: "🍜" },
  { value: "wellness", label: "Ayurveda & wellness", emoji: "🧘", only: "LK" },
  { value: "temples", label: "Temples & gardens", emoji: "⛩️", only: "JP" },
  { value: "seasons", label: "Cherry blossom & autumn colours", emoji: "🌸", only: "JP" },
  { value: "onsen", label: "Hot springs (onsen)", emoji: "♨️", only: "JP" },
  { value: "city", label: "City life & shopping", emoji: "🌃", only: "JP" },
  { value: "anime", label: "Anime & pop culture", emoji: "🎮", only: "JP" },
  { value: "mountains", label: "Mountains & hiking", emoji: "🗻", only: "JP" },
  { value: "photography", label: "Photography", emoji: "📷" },
];
export const interestsIn = (country: CountryCode) => tripInterests.filter((i) => !i.only || i.only === country);

export const hotelLevels = [
  { value: "budget", label: "Budget-friendly", hint: "Clean, comfortable guesthouses" },
  { value: "comfort", label: "Comfort", hint: "Good 3–4★ hotels and villas" },
  { value: "luxury", label: "Luxury & boutique", hint: "5★ resorts and special stays" },
] as const;

export const tripPaces = [
  { value: "relaxed", label: "Relaxed", hint: "Fewer places, more time in each" },
  { value: "balanced", label: "Balanced", hint: "A good mix of seeing and resting" },
  { value: "packed", label: "Packed", hint: "See as much as possible" },
] as const;

/** Rough budget per person, excluding international flights. */
export const tripBudgets = [
  { value: "under-1000", label: "Under $1,000" },
  { value: "1000-2000", label: "$1,000 – $2,000" },
  { value: "2000-3500", label: "$2,000 – $3,500" },
  { value: "over-3500", label: "Over $3,500" },
] as const;

export const labelOf = <T extends { value: string; label: string }>(list: readonly T[], value: string | null | undefined) =>
  list.find((x) => x.value === value)?.label ?? value ?? "";
