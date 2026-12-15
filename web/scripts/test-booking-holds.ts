/**
 * Safety test for seat holds: overbooking races, expiry, confirm/cancel, limits.
 * Uses a temporary departure 300 days ahead (never shown on the site) and
 * deletes everything it creates. Run: npm run test:bookings
 */
import "dotenv/config";
import { db } from "@/lib/db";
import { cancelBooking, confirmBooking, createBookingRequest, releaseExpiredHolds } from "@/lib/bookings";

let failures = 0;
const check = (label: string, ok: boolean, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${extra ? `  (${extra})` : ""}`);
  if (!ok) failures++;
};
const seats = async (id: string) => (await db.tourAvailability.findUniqueOrThrow({ where: { id } })).booked;

async function main() {
  const tour = await db.tour.findUniqueOrThrow({ where: { slug: "ella-nine-arch-bridge-and-little-adams-peak" } }); // a published shared-group tour
  const dep = await db.tourAvailability.create({
    data: { tourId: tour.id, startsAt: new Date(Date.now() + 300 * 86_400_000), capacity: 5 },
  });
  const base = { departureId: dep.id, children: 0, extraIds: [], leadName: "Race Test", leadPhone: "+94770000000" };

  try {
    // 1. Ten people try to book 2 seats each at the same instant; only 5 seats exist.
    const results = await Promise.all(
      Array.from({ length: 10 }, (_, i) => createBookingRequest({ ...base, adults: 2, leadEmail: `race${i}@test.invalid` })),
    );
    const ok = results.filter((r) => r.ok).length;
    check("concurrent requests: exactly 2 of 10 succeed (4 of 5 seats)", ok === 2, `${ok} succeeded`);
    check("seat counter is 4, never above capacity", (await seats(dep.id)) === 4, `booked=${await seats(dep.id)}`);
    const soldOut = results.filter((r) => !r.ok && r.reason === "sold_out").length;
    check("the other 8 are told it's sold out", soldOut === 8);

    // 2. Last single seat can still be taken.
    const last = await createBookingRequest({ ...base, adults: 1, leadEmail: "last@test.invalid" });
    check("last single seat can be booked", last.ok && (await seats(dep.id)) === 5);

    // 3. Expired hold releases its seats exactly once, even with concurrent cleanup.
    const one = await db.booking.findFirstOrThrow({ where: { availabilityId: dep.id, leadEmail: "race0@test.invalid" } })
      .catch(() => db.booking.findFirstOrThrow({ where: { availabilityId: dep.id, adults: 2 } }));
    await db.booking.update({ where: { id: one.id }, data: { holdExpiresAt: new Date(Date.now() - 1000) } });
    await Promise.all([releaseExpiredHolds(), releaseExpiredHolds(), releaseExpiredHolds()]);
    const expired = await db.booking.findUniqueOrThrow({ where: { id: one.id } });
    check("expired hold → EXPIRED, 2 seats released once", expired.status === "EXPIRED" && (await seats(dep.id)) === 3, `booked=${await seats(dep.id)}`);

    // 4. An expired booking cannot be confirmed.
    check("cannot confirm an expired booking", !(await confirmBooking(one.id)));

    // 5. Confirm keeps seats; cancel releases them; double cancel does nothing.
    const other = await db.booking.findFirstOrThrow({ where: { availabilityId: dep.id, status: "PENDING", adults: 2 } });
    check("confirm pending booking", await confirmBooking(other.id));
    check("confirmed booking keeps seats", (await seats(dep.id)) === 3);
    const [c1, c2] = await Promise.all([cancelBooking(other.id), cancelBooking(other.id)]);
    check("cancel releases 2 seats exactly once (two clicks at once)", [c1, c2].filter(Boolean).length === 1 && (await seats(dep.id)) === 1, `booked=${await seats(dep.id)}`);

    // 6. One email can't hoard seats.
    const e = "hoarder@test.invalid";
    const h1 = await createBookingRequest({ ...base, adults: 1, leadEmail: e });
    const h2 = await createBookingRequest({ ...base, adults: 1, leadEmail: e });
    const h3 = await createBookingRequest({ ...base, adults: 1, leadEmail: e });
    check("max 2 pending requests per email", h1.ok && h2.ok && !h3.ok && h3.reason === "too_many_pending");

    // 7. Group bigger than the tour allows.
    const big = await createBookingRequest({ ...base, adults: tour.maxGroupSize + 1, leadEmail: "big@test.invalid" });
    check("group above max size is refused", !big.ok && big.reason === "too_many_guests");

    // 8. Price comes from the database.
    const priced = await db.booking.findFirstOrThrow({ where: { availabilityId: dep.id, leadEmail: "last@test.invalid" } });
    const expected = tour.basePrice.toNumber();
    check(`price is from the database ($${expected} × 1)`, priced.total.toNumber() === expected, `total=${priced.total}`);
  } finally {
    await db.bookingExtra.deleteMany({ where: { booking: { availabilityId: dep.id } } });
    const del = await db.booking.deleteMany({ where: { availabilityId: dep.id } });
    await db.tourAvailability.delete({ where: { id: dep.id } });
    console.log(`cleanup: removed test departure and ${del.count} test bookings`);
    await db.$disconnect();
  }
  console.log(failures ? `\n${failures} FAILED` : "\nALL PASSED");
  process.exit(failures ? 1 : 0);
}
main();
