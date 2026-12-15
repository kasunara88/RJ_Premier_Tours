import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

/** A booking can be reviewed once its tour has finished, if it went ahead. */
export function canReview(b: { status: string; startsAt: Date; durationMinutes: number; hasReview: boolean }, now = new Date()) {
  if (b.hasReview) return false;
  if (b.status !== "CONFIRMED" && b.status !== "COMPLETED") return false;
  return b.startsAt.getTime() + b.durationMinutes * 60_000 <= now.getTime();
}

/** "sarah jane smith" → "Sarah". Only the first name is ever shown publicly. */
export function publicFirstName(fullName: string) {
  const first = fullName.trim().split(/\s+/)[0] ?? "";
  return first ? first[0].toUpperCase() + first.slice(1).toLowerCase() : "Verified traveller";
}

/** Keep Tour.ratingAvg / ratingCount in step with its published reviews. */
export async function recalcTourRating(tourId: string, tx: Prisma.TransactionClient | typeof db = db) {
  const agg = await tx.review.aggregate({
    where: { tourId, published: true },
    _avg: { rating: true },
    _count: true,
  });
  await tx.tour.update({
    where: { id: tourId },
    data: { ratingAvg: Math.round((agg._avg.rating ?? 0) * 10) / 10, ratingCount: agg._count },
  });
}
