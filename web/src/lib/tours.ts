import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { isDayBlocked, isDepartureBlocked, loadBlocks } from "@/lib/blocked-dates";
import { releaseExpiredHolds } from "@/lib/bookings";
import type { Prisma } from "@/generated/prisma/client";
import { countries, DEFAULT_COUNTRY } from "@/config/countries";
import { isOnRequest } from "@/lib/format";

/*
 * Data access for tours.
 * - Catalogue content (titles, itineraries, filter options) is cached ("use cache").
 *   Call revalidateTag("tours") / revalidateTag(`tour:${slug}`) after admin edits.
 * - Availability and spots left are always read live.
 * All values returned are plain (Decimal → number) so they can cross into Client Components.
 */

// ─── Filters ─────────────────────────────────────────────

export const SORTS = {
  recommended: "Recommended",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  duration: "Shortest first",
} as const;

export const DURATIONS = {
  "half-day": { label: "Up to 4 hours", max: 240 },
  "full-day": { label: "4 – 10 hours", min: 241, max: 600 },
  "multi-day": { label: "Multi-day", min: 601 },
} as const;

const optionalText = z
  .string()
  .trim()
  .max(80)
  .optional()
  .transform((v) => v || undefined);

export const tourFiltersSchema = z.object({
  q: optionalText,
  destination: optionalText,
  country: z.string().trim().regex(/^[A-Z]{2}$/).optional().catch(undefined),
  category: optionalText,
  duration: z.enum(Object.keys(DURATIONS) as [keyof typeof DURATIONS]).optional().catch(undefined),
  maxPrice: z.coerce.number().positive().max(100_000).optional().catch(undefined),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .catch(undefined),
  guests: z.coerce.number().int().min(1).max(50).optional().catch(undefined),
  sort: z.enum(Object.keys(SORTS) as [keyof typeof SORTS]).catch("recommended").default("recommended"),
});

export type TourFilters = z.infer<typeof tourFiltersSchema>;

export function parseTourFilters(params: Record<string, string | string[] | undefined>): TourFilters {
  const flat = Object.fromEntries(
    Object.entries(params).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]),
  );
  return tourFiltersSchema.parse(flat);
}

// ─── Listing ─────────────────────────────────────────────

export const cardSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  durationMinutes: true,
  basePrice: true,
  groupPrices: true,
  currency: true,
  isVerified: true,
  freeCancelHours: true,
  ratingAvg: true,
  ratingCount: true,
  destination: { select: { name: true, slug: true, country: true } },
  images: { select: { key: true, alt: true }, orderBy: { position: "asc" }, take: 1 },
  categories: { select: { slug: true, icon: true } },
} satisfies Prisma.TourSelect;

type CardRow = Prisma.TourGetPayload<{ select: typeof cardSelect }>;

export function toCard(t: CardRow) {
  return {
    ...t,
    basePrice: t.basePrice.toNumber(),
    groupPrices: t.groupPrices.map((p) => p.toNumber()),
    image: t.images[0] ?? null,
    icon: t.categories[0]?.icon ?? null,
  };
}

export type TourCardData = ReturnType<typeof toCard>;

/** Start/end of a calendar day in one country. */
function dayRange(date: string, utcOffset: string) {
  const start = new Date(`${date}T00:00:00${utcOffset}`);
  return { gte: start, lt: new Date(start.getTime() + 86_400_000) };
}

export async function listTours(filters: TourFilters) {
  await connection(); // results depend on live availability
  await releaseExpiredHolds();
  const { q, destination, country, category, duration, maxPrice, date, guests, sort } = filters;
  const durationRange = duration ? DURATIONS[duration] : undefined;
  const minSpots = guests ?? 1;

  // Open departures: any time from now, or on the chosen day in the tour's own country.
  const open: Prisma.TourAvailabilityWhereInput = {
    isClosed: false,
    ...(date
      ? { OR: Object.values(countries).map((c) => ({ startsAt: dayRange(date, c.utcOffset), tour: { timezone: c.timeZone } })) }
      : { startsAt: { gt: new Date() } }),
  };

  const where: Prisma.TourWhereInput = {
    status: "PUBLISHED",
    ...(q && {
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { summary: { contains: q, mode: "insensitive" } },
        { destination: { name: { contains: q, mode: "insensitive" } } },
      ],
    }),
    ...((destination || country) && {
      destination: { ...(destination && { slug: destination }), ...(country && { country }) },
    }),
    ...(category && { categories: { some: { slug: category } } }),
    ...(maxPrice && { basePrice: { gt: 0, lte: maxPrice } }),
    ...(durationRange && {
      durationMinutes: {
        ...("min" in durationRange && { gte: durationRange.min }),
        ...("max" in durationRange && { lte: durationRange.max }),
      },
    }),
    // "Price on request" tours have no fixed dates: show them for any day.
    AND: [{ OR: [{ basePrice: 0 }, { availability: { some: open } }] }],
  };

  const orders: Record<TourFilters["sort"], Prisma.TourOrderByWithRelationInput[]> = {
    recommended: [{ isVerified: "desc" }, { ratingAvg: "desc" }, { ratingCount: "desc" }],
    "price-asc": [{ basePrice: "asc" }],
    "price-desc": [{ basePrice: "desc" }],
    duration: [{ durationMinutes: "asc" }],
  };
  const orderBy = orders[sort];

  const [blocks, rows] = await Promise.all([loadBlocks(), db.tour.findMany({
    where,
    orderBy,
    take: 60,
    select: {
      ...cardSelect,
      timezone: true,
      availability: {
        where: open,
        select: { startsAt: true, capacity: true, booked: true },
      },
    },
  })]);

  // Keep only tours with enough seats left for the group on a matching departure.
  const tours = rows
    .filter((t) => {
      const tour = { ...t, country: t.destination.country };
      if (t.basePrice.isZero()) return !date || !isDayBlocked(blocks, tour, date);
      return t.availability.some((a) => a.capacity - a.booked >= minSpots && !isDepartureBlocked(blocks, tour, a.startsAt));
    })
    .map((t) => toCard(t));
  // No price yet can't be "cheapest": those go last when sorting by price.
  return sort.startsWith("price") ? [...tours.filter((t) => !isOnRequest(t)), ...tours.filter(isOnRequest)] : tours;
}

export async function getFilterOptions() {
  "use cache";
  cacheLife("hours");
  cacheTag("tours");

  const [placeRows, categoryRows, priceAgg] = await Promise.all([
    db.destination.findMany({
      where: { isPublished: true, tours: { some: { status: "PUBLISHED" } } },
      select: { slug: true, name: true, country: true, _count: { select: { tours: { where: { status: "PUBLISHED" } } } } },
      orderBy: { name: "asc" },
    }),
    db.category.findMany({
      where: { tours: { some: { status: "PUBLISHED" } } },
      select: {
        slug: true, name: true, icon: true,
        tours: { where: { status: "PUBLISHED" }, select: { destination: { select: { country: true } } } },
      },
      orderBy: { name: "asc" },
    }),
    db.tour.aggregate({ where: { status: "PUBLISHED" }, _max: { basePrice: true } }),
  ]);

  const destinations = placeRows.map(({ _count, ...d }) => ({ ...d, tourCount: _count.tours }));
  const categories = categoryRows.map(({ slug, name, icon }) => ({ slug, name, icon }));

  // Countries with at least one published tour, home country first.
  const codes = [...new Set(destinations.map((d) => d.country))].sort((a, b) =>
    a === DEFAULT_COUNTRY ? -1 : b === DEFAULT_COUNTRY ? 1 : a.localeCompare(b),
  );

  /** Number of published tours per country. */
  const tourCounts: Record<string, number> = {};
  for (const d of destinations) tourCounts[d.country] = (tourCounts[d.country] ?? 0) + d.tourCount;

  /** Kinds of trip that country really has. */
  const categoriesByCountry = Object.fromEntries(
    codes.map((code) => [code, categories.filter((_, i) => categoryRows[i].tours.some((t) => t.destination.country === code))]),
  );

  return { destinations, categories, categoriesByCountry, tourCounts, countries: codes, maxPrice: Math.ceil(priceAgg._max.basePrice?.toNumber() ?? 0) };
}

/** Verified and best-rated first. */
export async function getFeaturedTours(limit = 3, country?: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("tours");

  const rows = await db.tour.findMany({
    where: { status: "PUBLISHED", ...(country && { destination: { country } }) },
    orderBy: [{ isVerified: "desc" }, { ratingAvg: "desc" }, { createdAt: "desc" }],
    take: limit,
    select: cardSelect,
  });
  return rows.map(toCard);
}

// ─── Detail ──────────────────────────────────────────────

export async function getTour(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("tours", `tour:${slug}`);

  const t = await db.tour.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: {
      vendor: { select: { name: true, isHouse: true } },
      destination: { select: { name: true, slug: true, country: true } },
      categories: { select: { name: true, slug: true, icon: true } },
      images: { orderBy: { position: "asc" }, select: { key: true, alt: true } },
      itinerary: { orderBy: { position: "asc" } },
      extras: { orderBy: { price: "asc" } },
      reviews: {
        where: { published: true },
        orderBy: { createdAt: "desc" },
        take: 6,
        select: { id: true, rating: true, title: true, body: true, createdAt: true, authorName: true, country: true },
      },
    },
  });
  if (!t) return null;

  return {
    ...t,
    basePrice: t.basePrice.toNumber(),
    childPrice: t.childPrice?.toNumber() ?? null,
    groupPrices: t.groupPrices.map((p) => p.toNumber()),
    extras: t.extras.map((e) => ({ id: e.id, name: e.name, perGuest: e.perGuest, price: e.price.toNumber() })),
  };
}

export type TourDetail = NonNullable<Awaited<ReturnType<typeof getTour>>>;

export type Departure = {
  id: string;
  startsAt: string; // ISO
  spotsLeft: number;
  price: number;
};

/** Live: upcoming open departures for one tour (next ~4 months). */
export async function getDepartures(tourId: string): Promise<Departure[]> {
  await connection();
  await releaseExpiredHolds();
  const now = new Date();
  const [blocks, rows] = await Promise.all([loadBlocks(), db.tourAvailability.findMany({
    where: {
      tourId,
      isClosed: false,
      startsAt: { gt: now, lt: new Date(now.getTime() + 120 * 86_400_000) },
    },
    orderBy: { startsAt: "asc" },
    select: {
      id: true, startsAt: true, capacity: true, booked: true, priceOverride: true,
      tour: {
        select: {
          id: true, basePrice: true, groupPrices: true, timezone: true, durationMinutes: true,
          destination: { select: { country: true } },
        },
      },
    },
  })]);

  return rows
    .filter((r) => !isDepartureBlocked(blocks, { ...r.tour, country: r.tour.destination.country }, r.startsAt))
    .map((r) => ({
      id: r.id,
      startsAt: r.startsAt.toISOString(),
      // A private departure is either free (the whole vehicle) or taken.
      spotsLeft: r.tour.groupPrices.length && r.booked > 0 ? 0 : Math.max(0, r.capacity - r.booked),
      price: (r.tour.groupPrices.length ? r.tour.basePrice : (r.priceOverride ?? r.tour.basePrice)).toNumber(),
    }))
    .filter((d) => d.spotsLeft > 0);
}

export async function getVerifiedTourCount() {
  "use cache";
  cacheLife("hours");
  cacheTag("tours");
  return db.tour.count({ where: { status: "PUBLISHED", isVerified: true } });
}
