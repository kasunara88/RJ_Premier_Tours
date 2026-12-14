/**
 * ─────────────────────────────────────────────────────────────────────
 *  "PLAN MY TRIP" FORM — edit the choices travellers see.
 * ─────────────────────────────────────────────────────────────────────
 *  Safe to change: add or remove places and interests, reword labels,
 *  change the reply promise. Keep each `value` short and never change
 *  a value that saved requests already use (rename the label instead).
 */

export const tripPlanner = {
  /** Shown to travellers after they send the form. Only promise what you can keep. */
  replyWithinHours: 24,
  /** Spam guard: most requests one email address can send in 24 hours. */
  maxRequestsPerEmailPerDay: 3,
  /** Longest trip the form accepts, in nights. */
  maxNights: 60,
};

/** Places to tick. Grouped by region so the list is easy to scan. */
export const tripPlaces: { region: string; places: string[] }[] = [
  { region: "Cultural Triangle", places: ["Sigiriya", "Dambulla", "Polonnaruwa", "Anuradhapura"] },
  { region: "Hill Country", places: ["Kandy", "Nuwara Eliya", "Ella", "Horton Plains"] },
  { region: "Wildlife", places: ["Yala", "Udawalawe", "Minneriya", "Wilpattu"] },
  { region: "South & West Coast", places: ["Galle", "Mirissa", "Bentota", "Hiriketiya"] },
  { region: "East & North", places: ["Trincomalee", "Pasikudah", "Arugam Bay", "Jaffna"] },
  { region: "City", places: ["Colombo"] },
];
export const allTripPlaces = tripPlaces.flatMap((g) => g.places);

export const tripInterests = [
  { value: "culture", label: "Culture & ancient cities", emoji: "🏛️" },
  { value: "wildlife", label: "Wildlife & safari", emoji: "🐘" },
  { value: "beaches", label: "Beaches & relaxing", emoji: "🏖️" },
  { value: "tea-hills", label: "Tea country & hiking", emoji: "🍃" },
  { value: "trains", label: "Scenic train rides", emoji: "🚂" },
  { value: "whales", label: "Whale watching", emoji: "🐋" },
  { value: "adventure", label: "Adventure & surfing", emoji: "🏄" },
  { value: "food", label: "Food & cooking", emoji: "🍛" },
  { value: "wellness", label: "Ayurveda & wellness", emoji: "🧘" },
  { value: "photography", label: "Photography", emoji: "📷" },
] as const;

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
