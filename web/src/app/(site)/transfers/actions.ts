"use server";

import { randomInt } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { getSession } from "@/lib/session";
import { siteLink } from "@/lib/site-url";
import { getAirport, transferPrice, transferRules, vehicleFor } from "@/config/transfers";
import { getCountry } from "@/config/countries";

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I mix-ups
const newReference = () => `TR-${Array.from({ length: 6 }, () => REF_ALPHABET[randomInt(REF_ALPHABET.length)]).join("")}`;

const optionalText = (max: number) => z.string().trim().max(max).transform((s) => s || null).nullable().default(null);

const schema = z.object({
  airport: z.string().max(60),
  direction: z.enum(["from-airport", "to-airport"]),
  route: z.string().min(1, "Please choose where you're going.").max(60),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose the date."),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Please choose the time."),
  flight: optionalText(20),
  passengers: z.coerce.number().int().min(1).max(transferRules.maxPassengers),
  luggage: optionalText(100),
  address: optionalText(200),
  leadName: z.string().trim().min(2, "Please enter your full name.").max(100),
  leadEmail: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(200),
  leadPhone: z
    .string()
    .trim()
    .transform((s) => s.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^\+?\d{8,15}$/, "Please add your WhatsApp number with country code, e.g. +44 7700 900123.")),
  notes: optionalText(1000),
  website: z.string().max(0).optional(), // honeypot: real people leave this empty
});

export type TransferState =
  | { status: "idle" }
  | { status: "error"; errors: Partial<Record<string, string>>; message?: string }
  | { status: "sent"; reference: string; whatsappMessage: string; summary: string };

const whenIn = (timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone,
  });

export async function requestTransfer(_prev: TransferState, formData: FormData): Promise<TransferState> {
  const raw = Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string") as [string, string][]);
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    const visible = Object.keys(errors).filter((k) => k !== "website" && k !== "airport" && k !== "direction");
    return visible.length
      ? { status: "error", errors }
      : { status: "error", errors: {}, message: "Something went wrong. Please try again." };
  }
  const d = parsed.data;

  // Route and price come from our own list, never from the browser.
  const airport = getAirport(d.airport);
  const route = airport?.routes.find((r) => r.id === d.route);
  if (!airport || !route) return { status: "error", errors: { route: "Please choose where you're going." } };

  // Local time at the airport (fixed offset, no daylight saving). Must be at least 3 hours ahead.
  const country = getCountry(airport.country);
  const when = whenIn(country.timeZone);
  const pickupAt = new Date(`${d.date}T${d.time}:00${country.utcOffset}`);
  if (Number.isNaN(pickupAt.getTime()) || pickupAt.getTime() < Date.now() + 3 * 3600_000) {
    return { status: "error", errors: { date: "Please choose a time at least 3 hours from now. Sooner? Message us on WhatsApp." } };
  }
  if (pickupAt.getTime() > Date.now() + 365 * 86_400_000) {
    return { status: "error", errors: { date: "We take transfer requests up to a year ahead." } };
  }

  const since = new Date(Date.now() - 86_400_000);
  const recent = await db.transferRequest.count({ where: { leadEmail: d.leadEmail, createdAt: { gte: since } } });
  if (recent >= transferRules.maxRequestsPerEmailPerDay) {
    return { status: "error", errors: {}, message: "We've already received a few requests from this email today. We'll reply soon, or message us on WhatsApp." };
  }

  const vehicle = vehicleFor(d.passengers);
  const price = transferPrice(route, d.passengers);
  const fromAirport = d.direction === "from-airport";
  const session = await getSession();

  let reference = "";
  for (let attempt = 0; attempt < 5 && !reference; attempt++) {
    try {
      const created = await db.transferRequest.create({
        data: {
          reference: newReference(),
          userId: session?.user?.id ?? null,
          airport: airport.slug,
          direction: d.direction,
          place: route.to,
          pickupAt,
          flight: d.flight?.toUpperCase() ?? null,
          passengers: d.passengers,
          luggage: d.luggage,
          vehicle,
          price,
          address: d.address,
          leadName: d.leadName,
          leadEmail: d.leadEmail,
          leadPhone: d.leadPhone,
          notes: d.notes,
        },
        select: { reference: true },
      });
      reference = created.reference;
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") continue; // reference taken: try another
      throw e;
    }
  }
  if (!reference) throw new Error("Could not create a unique transfer reference");

  const trip = fromAirport ? `${airport.shortName} (${airport.code}) → ${route.to}` : `${route.to} → ${airport.shortName} (${airport.code})`;
  const summary = `${trip} · ${when.format(pickupAt)} · ${d.passengers} passenger${d.passengers === 1 ? "" : "s"} · ${vehicle} · US$${price}`;
  const whatsappMessage = [
    "Hi RJ Global Travels 👋",
    "I'd like to book an airport transfer:",
    "",
    `🎫 *${reference}*`,
    `🚘 *${trip}*`,
    `${fromAirport ? "🛬 Landing" : "🕐 Pickup"}: ${when.format(pickupAt)}${d.flight ? ` · flight ${d.flight.toUpperCase()}` : ""}`,
    `👥 ${d.passengers} passenger${d.passengers === 1 ? "" : "s"} · ${vehicle}${d.luggage ? ` · 🧳 ${d.luggage}` : ""}`,
    d.address ? `📍 ${fromAirport ? "Drop-off" : "Pickup"}: ${d.address}` : null,
    `💵 *US$${price}* per vehicle`,
    `🙋 ${d.leadName}`,
    "",
    siteLink(`/transfers/${airport.slug}`),
  ]
    .filter(Boolean)
    .join("\n");

  return { status: "sent", reference, whatsappMessage, summary };
}
