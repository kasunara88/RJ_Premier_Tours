import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { bookingRules } from "@/config/booking";
import { isDepartureBlocked, loadBlocks } from "@/lib/blocked-dates";
import { db } from "@/lib/db";
import { calculatePrice } from "@/lib/pricing";
import { Prisma } from "@/generated/prisma/client";

/*
 * Seat holds
 * ──────────
 * TourAvailability.booked counts seats taken by CONFIRMED bookings and by
 * PENDING bookings whose hold has not run out. A seat is reserved with one
 * conditional UPDATE, so two people can never both get the last seat.
 * Expired holds are released lazily (before availability is read or a booking
 * is made), so no background job is needed to keep counts right.
 */

/** Mark PENDING bookings past their hold as EXPIRED and give their seats back. Safe to run concurrently. */
export async function releaseExpiredHolds(client: Prisma.TransactionClient | typeof db = db) {
  return client.$executeRaw`
    WITH expired AS (
      UPDATE "Booking"
         SET status = 'EXPIRED', "updatedAt" = now()
       WHERE status = 'PENDING' AND "holdExpiresAt" < now()
   RETURNING "availabilityId", adults + children AS seats
    ), totals AS (
      SELECT "availabilityId", SUM(seats)::int AS seats FROM expired GROUP BY 1
    )
    UPDATE "TourAvailability" a
       SET booked = GREATEST(0, a.booked - totals.seats)
      FROM totals
     WHERE a.id = totals."availabilityId"`;
}

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I
function newReference() {
  let s = "";
  for (let i = 0; i < 6; i++) s += REF_ALPHABET[randomInt(REF_ALPHABET.length)];
  return `RJ-${s}`;
}

export type BookingRequest = {
  departureId: string;
  adults: number;
  children: number;
  extraIds: string[];
  leadName: string;
  leadEmail: string;
  leadPhone: string;
  leadCountry?: string;
  pickupLocation?: string;
  specialRequest?: string;
  userId?: string;
};

export type BookingResult =
  | { ok: true; reference: string; accessToken: string }
  | { ok: false; reason: "unavailable" | "sold_out" | "too_many_pending" | "too_many_guests"; spotsLeft?: number };

class Abort extends Error {
  constructor(public result: Extract<BookingResult, { ok: false }>) {
    super(result.reason);
  }
}

/** Create a PENDING booking and hold its seats, or explain why not. */
export async function createBookingRequest(req: BookingRequest): Promise<BookingResult> {
  const guests = req.adults + req.children;
  const email = req.leadEmail.trim().toLowerCase();

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await db.$transaction(async (tx) => {
        await releaseExpiredHolds(tx);

        const pending = await tx.booking.count({ where: { leadEmail: email, status: "PENDING" } });
        if (pending >= bookingRules.maxPendingPerEmail) throw new Abort({ ok: false, reason: "too_many_pending" });

        const dep = await tx.tourAvailability.findUnique({
          where: { id: req.departureId },
          include: { tour: { include: { extras: true, destination: { select: { country: true } } } } },
        });
        if (!dep || dep.isClosed || dep.startsAt <= new Date() || dep.tour.status !== "PUBLISHED" || dep.tour.basePrice.lte(0)) {
          throw new Abort({ ok: false, reason: "unavailable" });
        }
        if (guests > dep.tour.maxGroupSize) throw new Abort({ ok: false, reason: "too_many_guests" });

        // Atomic: only succeeds if enough seats are still free right now.
        // A private (group-priced) departure takes one booking only: it must be completely free.
        const isPrivate = dep.tour.groupPrices.length > 0;
        const reserved = await tx.$executeRaw`
          UPDATE "TourAvailability"
             SET booked = booked + ${guests}
           WHERE id = ${dep.id} AND "isClosed" = false AND "startsAt" > now()
             AND capacity - booked >= ${guests}
             AND (${!isPrivate} OR booked = 0)`;
        if (reserved !== 1) {
          const fresh = await tx.tourAvailability.findUnique({ where: { id: dep.id } });
          throw new Abort({ ok: false, reason: "sold_out", spotsLeft: !fresh || (isPrivate && fresh.booked > 0) ? 0 : Math.max(0, fresh.capacity - fresh.booked) });
        }

        // Days blocked by the team (e.g. sold on Viator). Checked after the seats are locked: see blockDates().
        if (isDepartureBlocked(await loadBlocks(tx), { ...dep.tour, country: dep.tour.destination.country }, dep.startsAt)) {
          throw new Abort({ ok: false, reason: "unavailable" });
        }

        // Price from the database only — never from the browser.
        const extras = dep.tour.extras.filter((e) => req.extraIds.includes(e.id));
        const price = calculatePrice({
          adults: req.adults,
          children: req.children,
          adultPrice: (dep.priceOverride ?? dep.tour.basePrice).toNumber(),
          childPrice: dep.tour.childPrice?.toNumber() ?? null,
          groupPrices: dep.tour.groupPrices.map((p) => p.toNumber()),
          extras: extras.map((e) => ({ name: e.name, price: e.price.toNumber(), perGuest: e.perGuest })),
          depositPercent: dep.tour.depositPercent,
        });

        const holdUntil = new Date(
          Math.min(
            Date.now() + bookingRules.holdHours * 3_600_000,
            dep.startsAt.getTime() - bookingRules.holdEndsBeforeStartMinutes * 60_000,
          ),
        );
        if (holdUntil.getTime() <= Date.now()) throw new Abort({ ok: false, reason: "unavailable" });

        const booking = await tx.booking.create({
          data: {
            reference: newReference(),
            accessToken: randomBytes(24).toString("base64url"),
            userId: req.userId,
            tourId: dep.tourId,
            availabilityId: dep.id,
            status: "PENDING",
            holdExpiresAt: holdUntil,
            adults: req.adults,
            children: req.children,
            leadName: req.leadName.trim(),
            leadEmail: email,
            leadPhone: req.leadPhone,
            leadCountry: req.leadCountry || null,
            pickupLocation: req.pickupLocation || null,
            specialRequest: req.specialRequest || null,
            currency: dep.tour.currency,
            subtotal: price.total,
            total: price.total,
            extras: {
              create: extras.map((e) => ({
                extraId: e.id,
                quantity: e.perGuest ? guests : 1,
                unitPrice: e.price,
              })),
            },
          },
          select: { reference: true, accessToken: true },
        });

        return { ok: true as const, ...booking };
      });
    } catch (e) {
      if (e instanceof Abort) return e.result;
      // Reference collision (1 in ~10^9): try again with a new one.
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") continue;
      throw e;
    }
  }
  throw new Error("Could not create a unique booking reference");
}

/** Load a booking for its status page. Access needs the secret token or the owning account. */
export async function getBookingForViewer(reference: string, opts: { token?: string; userId?: string }) {
  await releaseExpiredHolds();
  const b = await db.booking.findUnique({
    where: { reference },
    include: {
      tour: {
        select: {
          title: true, slug: true, timezone: true, durationMinutes: true, freeCancelHours: true, meetingPoint: true,
          destination: { select: { name: true, country: true } },
          images: { select: { key: true, alt: true }, orderBy: { position: "asc" }, take: 1 },
        },
      },
      availability: { select: { startsAt: true } },
      extras: { include: { extra: { select: { name: true } } } },
      review: { select: { rating: true, title: true, body: true, published: true } },
    },
  });
  if (!b) return null;
  const allowed = (opts.token && opts.token === b.accessToken) || (opts.userId && opts.userId === b.userId);
  if (!allowed) return null;
  return {
    ...b,
    total: b.total.toNumber(),
    extras: b.extras.map((x) => ({ name: x.extra.name, quantity: x.quantity, unitPrice: x.unitPrice.toNumber() })),
  };
}

/** Admin: confirm a held booking (keeps its seats). */
export async function confirmBooking(id: string) {
  return db.$transaction(async (tx) => {
    await releaseExpiredHolds(tx);
    const n = await tx.booking.updateMany({
      where: { id, status: "PENDING" },
      data: { status: "CONFIRMED", confirmedAt: new Date(), holdExpiresAt: null },
    });
    return n.count === 1;
  });
}

/** Admin: cancel a pending or confirmed booking and release its seats. */
export async function cancelBooking(id: string) {
  return db.$transaction(async (tx) => {
    const b = await tx.booking.findUnique({ where: { id } });
    if (!b || (b.status !== "PENDING" && b.status !== "CONFIRMED")) return false;
    const n = await tx.booking.updateMany({
      where: { id, status: b.status },
      data: { status: "CANCELLED", cancelledAt: new Date(), holdExpiresAt: null },
    });
    if (n.count !== 1) return false; // changed meanwhile (e.g. expired)
    await tx.$executeRaw`
      UPDATE "TourAvailability" SET booked = GREATEST(0, booked - ${b.adults + b.children}) WHERE id = ${b.availabilityId}`;
    return true;
  });
}
