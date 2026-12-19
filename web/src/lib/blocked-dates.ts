import "server-only";
import { db } from "@/lib/db";
import { localDateKey } from "@/lib/format";
import type { Prisma } from "@/generated/prisma/client";
import type { BlockReason } from "@/config/blocked-dates";

/*
 * Days nobody can book on our site: sold on Viator, a day off, and so on.
 * A block covers one tour, or every tour in a country. This file holds the one
 * rule for "is this day blocked?"; listings, tour pages, checkout and booking all use it.
 */

const DAY_MS = 86_400_000;

export const tourScope = (tourId: string) => `tour:${tourId}`;
export const countryScope = (country: string) => `country:${country}`;

/** "2027-01-05" for a @db.Date value (stored as midnight UTC). */
export const dateKey = (d: Date) => d.toISOString().slice(0, 10);

/** Two days back, so that "today" is included in every time zone. */
export const recentDays = () => new Date(Date.now() - 2 * DAY_MS);

export type BlockSet = ReadonlySet<string>;

/** Current and future blocks, ready for isDayBlocked / isDepartureBlocked. */
export async function loadBlocks(client: Prisma.TransactionClient | typeof db = db): Promise<BlockSet> {
  const rows = await client.blockedDate.findMany({
    where: { date: { gte: recentDays() } },
    select: { scope: true, date: true },
  });
  return new Set(rows.map((r) => `${r.scope}|${dateKey(r.date)}`));
}

export function isDayBlocked(blocks: BlockSet, tour: { id: string; country: string }, day: string) {
  return blocks.has(`${tourScope(tour.id)}|${day}`) || blocks.has(`${countryScope(tour.country)}|${day}`);
}

/** Every calendar day a departure uses, in the tour's country. Tours up to 24 hours use their start day only. */
export function departureDays(startsAt: Date, timezone: string, durationMinutes: number) {
  const first = Date.parse(`${localDateKey(startsAt, timezone)}T00:00:00Z`);
  const days = Math.max(1, Math.ceil(durationMinutes / 1440));
  return Array.from({ length: days }, (_, i) => dateKey(new Date(first + i * DAY_MS)));
}

export function isDepartureBlocked(
  blocks: BlockSet,
  tour: { id: string; country: string; timezone: string; durationMinutes: number },
  startsAt: Date,
) {
  return departureDays(startsAt, tour.timezone, tour.durationMinutes).some((day) => isDayBlocked(blocks, tour, day));
}

/** Admin: block days for one tour or a whole country. Returns how many were new. */
export async function blockDates(input: {
  target: { tourId: string } | { country: string };
  dates: string[];
  reason: BlockReason;
  note: string | null;
}) {
  const { target, dates, reason, note } = input;
  const tourId = "tourId" in target ? target.tourId : null;
  const scope = "tourId" in target ? tourScope(target.tourId) : countryScope(target.country);

  return db.$transaction(async (tx) => {
    // Wait for bookings being made right now. createBookingRequest locks its departure first and
    // checks blocks after, so a booking either lands before this block (and shows up on the admin
    // page) or sees the block and is refused.
    if ("tourId" in target) {
      await tx.$queryRaw`
        SELECT id FROM "TourAvailability"
         WHERE "tourId" = ${target.tourId} AND "startsAt" > now() ORDER BY id FOR UPDATE`;
    } else {
      await tx.$queryRaw`
        SELECT a.id FROM "TourAvailability" a
          JOIN "Tour" t ON t.id = a."tourId" JOIN "Destination" d ON d.id = t."destinationId"
         WHERE d.country = ${target.country} AND a."startsAt" > now() ORDER BY a.id FOR UPDATE OF a`;
    }
    const { count } = await tx.blockedDate.createMany({
      data: dates.map((d) => ({ scope, tourId, date: new Date(`${d}T00:00:00Z`), reason, note })),
      skipDuplicates: true,
    });
    return count;
  });
}
