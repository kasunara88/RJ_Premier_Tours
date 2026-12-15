/**
 * LOCAL TESTING ONLY: creates a confirmed booking for a tour that finished
 * two days ago, so you can try the customer review form on localhost.
 *
 *   npm run demo:review            → creates it and prints the booking link
 *   npm run demo:review -- remove  → deletes it (and its review), resets ratings
 *
 * Refuses to run against any database that isn't on this computer.
 */
import "dotenv/config";
import { randomBytes } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const url = process.env.DATABASE_URL ?? "";
if (!/@(localhost|127\.0\.0\.1)(:\d+)?\//.test(url)) {
  console.error("This only runs against a local database (localhost). Stopping.");
  process.exit(1);
}

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
const REFERENCE = "RJ-DEMO01";
const site = (process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");

async function resetRating(tourId: string) {
  const agg = await db.review.aggregate({ where: { tourId, published: true }, _avg: { rating: true }, _count: true });
  await db.tour.update({
    where: { id: tourId },
    data: { ratingAvg: Math.round((agg._avg.rating ?? 0) * 10) / 10, ratingCount: agg._count },
  });
}

async function remove() {
  const b = await db.booking.findUnique({ where: { reference: REFERENCE } });
  if (!b) return console.log("No demo booking to remove.");
  await db.review.deleteMany({ where: { bookingId: b.id } });
  await db.booking.delete({ where: { id: b.id } });
  await db.tourAvailability.delete({ where: { id: b.availabilityId } });
  await resetRating(b.tourId);
  console.log(`Removed ${REFERENCE} and its review.`);
}

async function create() {
  await remove(); // start fresh each time
  const tour = await db.tour.findFirstOrThrow({ where: { status: "PUBLISHED" }, orderBy: { createdAt: "asc" } });
  const startsAt = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
  const departure = await db.tourAvailability.create({ data: { tourId: tour.id, startsAt, capacity: 12, booked: 2 } });
  const accessToken = randomBytes(24).toString("base64url");
  const total = tour.basePrice.toNumber() * 2;
  await db.booking.create({
    data: {
      reference: REFERENCE,
      tourId: tour.id,
      availabilityId: departure.id,
      status: "CONFIRMED",
      confirmedAt: startsAt,
      adults: 2,
      leadName: "Demo Traveller",
      leadEmail: "demo.traveller@example.com",
      leadPhone: "+447700900123",
      leadCountry: "United Kingdom",
      accessToken,
      currency: tour.currency,
      subtotal: total,
      total,
    },
  });
  console.log(`Created ${REFERENCE}: "${tour.title}", finished 2 days ago.\n`);
  console.log(`Open this link to leave a review:\n${site}/bookings/${REFERENCE}?key=${accessToken}#review\n`);
  console.log("When you're done: npm run demo:review -- remove");
}

(process.argv[2] === "remove" ? remove() : create())
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
