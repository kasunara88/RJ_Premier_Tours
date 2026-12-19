"use server";

import { z } from "zod";
import { hotelLevels, interestsIn, placesIn, tripBudgets, tripPaces, tripPlanner } from "@/config/trip-planner";
import { todayIn, type CountryCode } from "@/config/countries";
import { createTripRequest } from "@/lib/trip-requests";
import { nightsBetween, tripWhatsAppMessage } from "@/lib/trip-summary";
import { getSession } from "@/lib/session";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const values = <T extends readonly { value: string }[]>(list: T) => list.map((x) => x.value) as [string, ...string[]];
const optionalText = (max: number) =>
  z.string().trim().max(max).transform((s) => s || null).nullable().default(null);
const list = z.string().default("").transform((s) => [...new Set(s.split("|").filter(Boolean))]);

const schema = z
  .object({
    country: z.enum(["LK", "JP"]) satisfies z.ZodType<CountryCode>,
    dateMode: z.enum(["exact", "flexible"]),
    startDate: z.string().default(""),
    endDate: z.string().default(""),
    travelMonth: z.string().default(""),
    nights: z.coerce.number().int().min(1).max(tripPlanner.maxNights).catch(10),
    adults: z.coerce.number().int().min(1).max(50),
    children: z.coerce.number().int().min(0).max(30).catch(0),
    childAges: optionalText(100),
    places: list,
    suggestPlaces: z.string().optional().transform((v) => v === "on"),
    interests: list,
    hotelLevel: z.enum(values(hotelLevels), { message: "Please choose a hotel style." }),
    pace: z.enum(values(tripPaces), { message: "Please choose a pace." }),
    budget: z.enum(values(tripBudgets)).nullable().catch(null),
    leadName: z.string().trim().min(2, "Please enter your full name.").max(100),
    leadEmail: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(200),
    leadPhone: z
      .string()
      .trim()
      .transform((s) => s.replace(/[\s()-]/g, ""))
      .pipe(z.string().regex(/^\+?\d{8,15}$/, "Please enter your WhatsApp number with country code, e.g. +44 7700 900123.")),
    leadCountry: optionalText(60),
    notes: optionalText(2000),
    website: z.string().max(0).optional(), // honeypot: real people leave this empty
  })
  // Keep only choices that exist in the chosen country.
  .transform((d) => ({
    ...d,
    places: d.places.filter((p) => placesIn(d.country).includes(p)),
    interests: d.interests.filter((v) => interestsIn(d.country).some((i) => i.value === v)),
  }))
  .superRefine((d, ctx) => {
    const today = todayIn(d.country);
    if (d.dateMode === "exact") {
      if (!DAY.test(d.startDate)) ctx.addIssue({ code: "custom", path: ["startDate"], message: "Please choose your arrival date." });
      else if (d.startDate < today) ctx.addIssue({ code: "custom", path: ["startDate"], message: "Arrival can't be in the past." });
      if (!DAY.test(d.endDate)) ctx.addIssue({ code: "custom", path: ["endDate"], message: "Please choose your departure date." });
      else if (DAY.test(d.startDate)) {
        const n = nightsBetween(d.startDate, d.endDate);
        if (n < 1) ctx.addIssue({ code: "custom", path: ["endDate"], message: "Departure must be after arrival." });
        else if (n > tripPlanner.maxNights)
          ctx.addIssue({ code: "custom", path: ["endDate"], message: `For trips over ${tripPlanner.maxNights} nights, message us on WhatsApp.` });
      }
    } else if (!MONTH.test(d.travelMonth) || d.travelMonth < today.slice(0, 7)) {
      ctx.addIssue({ code: "custom", path: ["travelMonth"], message: "Please choose the month you'd like to travel." });
    }
    if (d.places.length === 0 && !d.suggestPlaces) {
      ctx.addIssue({ code: "custom", path: ["places"], message: "Pick at least one place, or tick “suggest for me”." });
    }
  });

/** Which step of the form each field lives on, so errors open the right step. */
const STEP_OF: Record<string, number> = {
  country: 0, dateMode: 0, startDate: 0, endDate: 0, travelMonth: 0, nights: 0,
  adults: 1, children: 1, childAges: 1,
  places: 2, interests: 2,
  hotelLevel: 3, pace: 3, budget: 3,
  leadName: 4, leadEmail: 4, leadPhone: 4, leadCountry: 4, notes: 4,
};

export type TripState =
  | { status: "idle" }
  | { status: "error"; errors: Partial<Record<string, string>>; message?: string; step: number }
  | { status: "sent"; reference: string; whatsappMessage: string; email: string; country: CountryCode };

export async function submitTripRequest(_prev: TripState, formData: FormData): Promise<TripState> {
  const raw = Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string") as [string, string][]);
  const parsed = schema.safeParse(raw);

  if (!parsed.success) {
    if (parsed.error.issues.some((i) => i.path[0] === "website")) {
      return { status: "error", errors: {}, message: "Something went wrong. Please try again.", step: 4 };
    }
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    const step = Math.min(...Object.keys(errors).map((k) => STEP_OF[k] ?? 4));
    return { status: "error", errors, step };
  }

  const d = parsed.data;
  const exact = d.dateMode === "exact";
  const trip = {
    country: d.country,
    startDate: exact ? d.startDate : null,
    endDate: exact ? d.endDate : null,
    travelMonth: exact ? null : d.travelMonth,
    nights: exact ? nightsBetween(d.startDate, d.endDate) : d.nights,
    adults: d.adults,
    children: d.children,
    childAges: d.children > 0 ? d.childAges : null,
    places: d.places,
    suggestPlaces: d.suggestPlaces,
    interests: d.interests,
    hotelLevel: d.hotelLevel,
    pace: d.pace,
    budget: d.budget,
  };

  const session = await getSession();
  const result = await createTripRequest({
    ...trip,
    leadName: d.leadName,
    leadEmail: d.leadEmail,
    leadPhone: d.leadPhone,
    leadCountry: d.leadCountry,
    notes: d.notes,
    userId: session?.user?.id ?? null,
  });

  if (!result.ok) {
    return {
      status: "error",
      errors: {},
      step: 4,
      message: "We've already received a few trip requests from this email today. We'll be in touch soon, or message us on WhatsApp.",
    };
  }

  return {
    status: "sent",
    reference: result.reference,
    email: d.leadEmail,
    country: d.country,
    whatsappMessage: tripWhatsAppMessage({ ...trip, reference: result.reference, name: d.leadName }),
  };
}
