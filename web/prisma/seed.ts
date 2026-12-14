/**
 * Development seed data. Safe to run repeatedly (upserts by slug).
 * Run: npx prisma db seed
 *
 * The tours below are SAMPLE content for building the UI — replace them with
 * your real tours, prices and photos before launch.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const categories = [
  { slug: "culture-heritage", name: "Culture & Heritage", icon: "landmark" },
  { slug: "nature-wildlife", name: "Nature & Wildlife", icon: "trees" },
  { slug: "adventure", name: "Adventure", icon: "mountain" },
  { slug: "beach-coast", name: "Beach & Coast", icon: "waves" },
];

const destinations = [
  { slug: "sigiriya", name: "Sigiriya", country: "LK" },
  { slug: "kandy", name: "Kandy", country: "LK" },
  { slug: "ella", name: "Ella", country: "LK" },
  { slug: "galle", name: "Galle", country: "LK" },
];

type SampleTour = {
  slug: string;
  title: string;
  destination: string;
  categories: string[];
  summary: string;
  durationMinutes: number;
  basePrice: number;
  childPrice?: number;
  depositPercent?: number;
  departureHour: number;
  highlights: string[];
  included: string[];
  excluded: string[];
  itinerary: { title: string; durationMin?: number }[];
  extras: { name: string; price: number; perGuest: boolean }[];
};

const tours: SampleTour[] = [
  {
    slug: "sigiriya-rock-sunrise-climb",
    title: "Sigiriya Rock Fortress Sunrise Climb",
    destination: "sigiriya",
    categories: ["culture-heritage", "adventure"],
    summary: "Beat the heat and the crowds with a guided sunrise climb of the Lion Rock.",
    durationMinutes: 240,
    basePrice: 65,
    childPrice: 35,
    depositPercent: 20,
    departureHour: 5,
    highlights: ["Sunrise from the summit", "Ancient frescoes", "Licensed local guide"],
    included: ["Hotel pickup in Sigiriya/Dambulla", "Guide", "Bottled water"],
    excluded: ["Site entrance ticket", "Tips"],
    itinerary: [
      { title: "Hotel pickup", durationMin: 20 },
      { title: "Climb to the summit", durationMin: 90 },
      { title: "Sunrise & palace ruins", durationMin: 60 },
      { title: "Descent via the Lion's Paw", durationMin: 50 },
    ],
    extras: [{ name: "Village breakfast", price: 8, perGuest: true }],
  },
  {
    slug: "kandy-temple-and-tea-day-tour",
    title: "Kandy Temple of the Tooth & Tea Country Day Tour",
    destination: "kandy",
    categories: ["culture-heritage"],
    summary: "Sri Lanka's sacred Temple of the Tooth, a tea factory visit and the Peradeniya gardens.",
    durationMinutes: 480,
    basePrice: 89,
    childPrice: 45,
    departureHour: 8,
    highlights: ["Temple of the Sacred Tooth Relic", "Tea factory tasting", "Royal Botanical Gardens"],
    included: ["Private air-conditioned vehicle", "English-speaking driver-guide", "Tea tasting"],
    excluded: ["Entrance tickets", "Lunch"],
    itinerary: [
      { title: "Temple of the Tooth", durationMin: 90 },
      { title: "Tea factory & tasting", durationMin: 75 },
      { title: "Lunch break", durationMin: 60 },
      { title: "Peradeniya Botanical Gardens", durationMin: 120 },
    ],
    extras: [{ name: "Kandyan cultural dance show", price: 12, perGuest: true }],
  },
  {
    slug: "ella-nine-arch-bridge-and-little-adams-peak",
    title: "Ella: Nine Arch Bridge & Little Adam's Peak Hike",
    destination: "ella",
    categories: ["nature-wildlife", "adventure"],
    summary: "An easy morning hike to Ella's most famous viewpoints, timed for the train crossing.",
    durationMinutes: 210,
    basePrice: 35,
    childPrice: 20,
    departureHour: 7,
    highlights: ["Watch the train cross Nine Arch Bridge", "Panoramic views from Little Adam's Peak"],
    included: ["Local hiking guide", "Snacks & water"],
    excluded: ["Transport to Ella"],
    itinerary: [
      { title: "Little Adam's Peak hike", durationMin: 100 },
      { title: "Walk to Nine Arch Bridge", durationMin: 50 },
      { title: "Train crossing & photos", durationMin: 60 },
    ],
    extras: [{ name: "Tuk-tuk return to hotel", price: 5, perGuest: false }],
  },
];

/** Sri Lanka is UTC+05:30 all year (no daylight saving). */
const COLOMBO_OFFSET_MIN = 330;

/** Daily departures for the next `days` days, starting tomorrow, at a Colombo local hour. */
function departures(localHour: number, days = 45) {
  const out: Date[] = [];
  const today = new Date();
  for (let i = 1; i <= days; i++) {
    const utc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i, localHour);
    out.push(new Date(utc - COLOMBO_OFFSET_MIN * 60_000));
  }
  return out;
}

async function main() {
  for (const c of categories) {
    await db.category.upsert({ where: { slug: c.slug }, update: c, create: c });
  }
  for (const d of destinations) {
    await db.destination.upsert({ where: { slug: d.slug }, update: d, create: d });
  }

  // RJ Premier Tours is the first (house) vendor; Phase 2 vendors join alongside it.
  const house = await db.vendor.upsert({
    where: { slug: "rj-premier-tours" },
    update: {},
    create: {
      name: "RJ Premier Tours",
      slug: "rj-premier-tours",
      email: "bookings@example.com", // replace with your real bookings address
      isHouse: true,
      status: "APPROVED",
    },
  });

  for (const t of tours) {
    const destination = await db.destination.findUniqueOrThrow({ where: { slug: t.destination } });
    const data = {
      title: t.title,
      summary: t.summary,
      description: t.summary,
      durationMinutes: t.durationMinutes,
      basePrice: t.basePrice,
      childPrice: t.childPrice,
      currency: "USD",
      depositPercent: t.depositPercent,
      highlights: t.highlights,
      included: t.included,
      excluded: t.excluded,
      isVerified: true,
      status: "PUBLISHED" as const,
      vendorId: house.id,
      destinationId: destination.id,
    };

    const tour = await db.tour.upsert({
      where: { slug: t.slug },
      update: { ...data, categories: { set: t.categories.map((slug) => ({ slug })) } },
      create: { ...data, slug: t.slug, categories: { connect: t.categories.map((slug) => ({ slug })) } },
    });

    // Rebuild child rows so the seed stays idempotent.
    await db.itineraryStop.deleteMany({ where: { tourId: tour.id } });
    await db.itineraryStop.createMany({
      data: t.itinerary.map((s, position) => ({ ...s, position, tourId: tour.id })),
    });
    await db.tourExtra.deleteMany({ where: { tourId: tour.id, bookings: { none: {} } } });
    await db.tourExtra.createMany({ data: t.extras.map((e) => ({ ...e, tourId: tour.id })) });
    // Sample departures: replace any that have no bookings yet.
    await db.tourAvailability.deleteMany({ where: { tourId: tour.id, bookings: { none: {} } } });
    await db.tourAvailability.createMany({
      data: departures(t.departureHour).map((startsAt) => ({ tourId: tour.id, startsAt, capacity: 12 })),
      skipDuplicates: true,
    });
  }

  const counts = {
    vendors: await db.vendor.count(),
    tours: await db.tour.count(),
    departures: await db.tourAvailability.count(),
  };
  console.log("Seeded:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
