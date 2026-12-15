"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { siteLink } from "@/lib/site-url";
import { createBookingRequest } from "@/lib/bookings";
import { bookingFailureMessage, bookingWhatsAppMessage, describeGuests } from "@/lib/booking-messages";
import { formatDay, formatPrice, formatTime } from "@/lib/format";
import { getSession } from "@/lib/session";

const requestSchema = z.object({
  departure: z.string().min(1).max(40),
  adults: z.number().int().min(1).max(50),
  children: z.number().int().min(0).max(50),
  extras: z.array(z.string().max(40)).max(20),
  leadName: z.string().trim().min(2, "Please enter your full name.").max(100),
  leadPhone: z
    .string()
    .trim()
    .transform((s) => s.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^\+?\d{8,15}$/, "Please add your WhatsApp number with country code, e.g. +44 7700 900123.")),
  leadEmail: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(200),
  website: z.string().max(0).optional(), // honeypot: real people leave this empty
});

export type SheetBookingInput = z.input<typeof requestSchema>;

export type SheetBookingResult =
  | { ok: true; reference: string; bookingUrl: string; holdUntil: string; whatsappMessage: string }
  | { ok: false; errors?: Partial<Record<"leadName" | "leadPhone" | "leadEmail", string>>; message?: string; dateProblem?: boolean };

/** Booking from the tour page's booking sheet: holds the seats and returns what the sheet shows next. */
export async function requestBooking(input: SheetBookingInput): Promise<SheetBookingResult> {
  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (key === "leadName" || key === "leadPhone" || key === "leadEmail") errors[key] ??= issue.message;
    }
    if (!Object.keys(errors).length) {
      // Not something the guest can fix in the form: log which check failed so it's easy to trace.
      console.warn("[requestBooking] rejected:", parsed.error.issues.map((i) => i.path.join(".") || "input").join(", "));
    }
    return Object.keys(errors).length ? { ok: false, errors } : { ok: false, message: "Something went wrong. Please try again." };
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
    userId: session?.user?.id,
  });
  if (!result.ok) {
    return { ok: false, message: bookingFailureMessage(result), dateProblem: result.reason === "sold_out" || result.reason === "unavailable" };
  }

  const b = await db.booking.findUniqueOrThrow({
    where: { reference: result.reference },
    select: {
      adults: true, children: true, total: true, currency: true, leadName: true, holdExpiresAt: true, pickupLocation: true,
      tour: { select: { title: true, timezone: true, slug: true } },
      availability: { select: { startsAt: true } },
    },
  });
  const tz = b.tour.timezone;
  const startsAt = b.availability.startsAt;

  return {
    ok: true,
    reference: result.reference,
    bookingUrl: `/bookings/${result.reference}?key=${result.accessToken}`,
    holdUntil: b.holdExpiresAt ? `${formatDay(b.holdExpiresAt, tz)}, ${formatTime(b.holdExpiresAt, tz)}` : "",
    whatsappMessage: bookingWhatsAppMessage({
      reference: result.reference,
      tourTitle: b.tour.title,
      when: `${formatDay(startsAt, tz)} · ${formatTime(startsAt, tz)}`,
      guests: describeGuests(b.adults, b.children),
      total: formatPrice(b.total.toNumber(), b.currency),
      leadName: b.leadName,
      pickupLocation: b.pickupLocation,
      tourUrl: siteLink(`/tours/${b.tour.slug}`),
    }),
  };
}
