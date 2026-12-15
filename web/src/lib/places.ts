import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { cardSelect, toCard } from "@/lib/tours";

/*
 * Data for the destination and experience guide pages.
 * Cached like the rest of the catalogue: call revalidateTag("places") after
 * editing guide text, and revalidateTag("tours") after tour changes.
 */

const published = { status: "PUBLISHED" } as const;
const tourOrder = [{ ratingAvg: "desc" }, { createdAt: "desc" }] as const;

const summarySelect = {
  slug: true,
  name: true,
  tagline: true,
  heroKey: true,
  _count: { select: { tours: { where: published } } },
} as const;

/** Splits stored text into paragraphs (a blank line between paragraphs). */
export function paragraphs(text: string | null) {
  return (text ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}

// ─── Destinations ────────────────────────────────────────

export async function getDestinations() {
  "use cache";
  cacheLife("hours");
  cacheTag("places", "tours");

  const rows = await db.destination.findMany({
    where: { isPublished: true },
    select: { ...summarySelect, region: true, country: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return rows.map(({ _count, ...d }) => ({ ...d, tourCount: _count.tours }));
}

export type DestinationSummary = Awaited<ReturnType<typeof getDestinations>>[number];

export async function getDestination(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("places", "tours", `place:destination:${slug}`);

  const d = await db.destination.findUnique({
    where: { slug, isPublished: true },
    include: {
      tours: { where: published, orderBy: [...tourOrder], select: cardSelect },
    },
  });
  if (!d) return null;

  // Nearby: same region first, then the rest, at most three.
  const others = (await getDestinations()).filter((o) => o.slug !== slug);
  const nearby = [
    ...others.filter((o) => d.region && o.region === d.region),
    ...others.filter((o) => !d.region || o.region !== d.region),
  ].slice(0, 3);

  return { ...d, tours: d.tours.map(toCard), nearby };
}

export type DestinationDetail = NonNullable<Awaited<ReturnType<typeof getDestination>>>;

// ─── Experiences (tour categories) ───────────────────────

export async function getExperiences() {
  "use cache";
  cacheLife("hours");
  cacheTag("places", "tours");

  const rows = await db.category.findMany({
    select: { ...summarySelect, icon: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return rows.map(({ _count, ...c }) => ({ ...c, tourCount: _count.tours }));
}

export type ExperienceSummary = Awaited<ReturnType<typeof getExperiences>>[number];

export async function getExperience(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("places", "tours", `place:experience:${slug}`);

  const c = await db.category.findUnique({
    where: { slug },
    include: {
      tours: { where: published, orderBy: [...tourOrder], select: cardSelect },
    },
  });
  if (!c) return null;

  const others = (await getExperiences()).filter((o) => o.slug !== slug).slice(0, 3);
  return { ...c, tours: c.tours.map(toCard), others };
}

export type ExperienceDetail = NonNullable<Awaited<ReturnType<typeof getExperience>>>;
