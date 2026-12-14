"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createBookingRequest } from "@/lib/bookings";
import { getSession } from "@/lib/session";
import { bookingRules } from "@/config/booking";

const detailsSchema = z.object({
  departure: z.string().min(1).max(40),
  adults: z.coerce.number().int().min(1).max(50),
  children: z.coerce.number().int().min(0).max(50),
  extras: z
    .string()
    .max(500)
    .transform((s) => s.split(",").filter(Boolean).slice(0, 20)),
  leadName: z.string().trim().min(2, "Please enter your full name.").max(100),
  leadEmail: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(200),
  leadPhone: z
    .string()
    .trim()
    .transform((s) => s.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^\+?\d{8,15}$/, "Please enter your WhatsApp number with country code, e.g. +44 7700 900123.")),
  leadCountry: z.string().trim().max(60).optional(),
  pickupLocation: z.string().trim().max(200).optional(),
  specialRequest: z.string().trim().max(1000).optional(),
  agree: z.literal("on", { message: "Please accept the booking terms to continue." }),
  website: z.string().max(0).optional(), // honeypot: real people leave this empty
});

export type DetailsState = {
  errors?: Partial<Record<string, string>>;
  message?: string;
  values?: Record<string, string>;
};

const reasonMessages = {
  unavailable: "Sorry, this departure is no longer available. Please choose another date.",
  too_many_guests: "That group is larger than this tour allows. Message us on WhatsApp for a private tour.",
  too_many_pending: `You already have ${bookingRules.maxPendingPerEmail} booking requests waiting for confirmation. Please confirm those on WhatsApp first.`,
};

export async function submitDetails(_prev: DetailsState, formData: FormData): Promise<DetailsState> {
  const raw = Object.fromEntries(
    [...formData.entries()].filter(([, v]) => typeof v === "string") as [string, string][],
  );
  const values = { ...raw, agree: "" };

  const parsed = detailsSchema.safeParse(raw);
  if (!parsed.success) {
    if (parsed.error.issues.some((i) => i.path[0] === "website")) {
      return { message: "Something went wrong. Please try again." };
    }
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      errors[key] ??= issue.message;
    }
    return { errors, values };
  }

  const d = parsed.data;
  const session = await getSession();
  const result = await createBookingRequest({
    departureId: d.departure,
    adults: d.adults,
    children: d.children,
    extraIds: d.extras,
    leadName: d.leadName,
    leadEmail: d.leadEmail,
    leadPhone: d.leadPhone,
    leadCountry: d.leadCountry,
    pickupLocation: d.pickupLocation,
    specialRequest: d.specialRequest,
    userId: session?.user?.id,
  });

  if (!result.ok) {
    const message =
      result.reason === "sold_out"
        ? result.spotsLeft
          ? `Someone just booked before you: only ${result.spotsLeft} spot${result.spotsLeft === 1 ? "" : "s"} left now. Please reduce your group or pick another date.`
          : "Someone just booked the last seats on this departure. Please pick another date."
        : reasonMessages[result.reason];
    return { message, values };
  }

  redirect(`/bookings/${result.reference}?key=${result.accessToken}`);
}
