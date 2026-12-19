import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { CalendarCheck, CalendarDays, CalendarOff, Check, Clock, Star, X } from "lucide-react";
import { Badge, EmptyState, PageHeader, PanelSkeleton, StatusTabs } from "@/components/admin/ui";
import { canReview } from "@/lib/reviews";
import { describeGuests, guestMessage, reviewRequestMessage } from "@/lib/booking-messages";
import { SITE_URL } from "@/lib/site-url";
import { WhatsAppIcon } from "@/components/whatsapp";
import { isDepartureBlocked, loadBlocks } from "@/lib/blocked-dates";
import { db } from "@/lib/db";
import { releaseExpiredHolds } from "@/lib/bookings";
import { requireRole } from "@/lib/auth-guards";
import { formatDay, formatPrice, formatTime } from "@/lib/format";
import type { BookingStatus } from "@/generated/prisma/enums";
import { cancelBookingAction, confirmBookingAction } from "./actions";

export const metadata: Metadata = { title: "Bookings · Admin" };


const TABS: { status: BookingStatus; label: string }[] = [
  { status: "PENDING", label: "Waiting for confirmation" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "COMPLETED", label: "Completed" },
  { status: "EXPIRED", label: "Expired" },
  { status: "CANCELLED", label: "Cancelled" },
];

export default function AdminBookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  return (
    <>
      <PageHeader title="Bookings" description="Confirm requests on WhatsApp, then mark them here. Holds release the seats automatically when they end." />
      <Suspense fallback={<PanelSkeleton />}>
        <BookingsTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function BookingsTable({ searchParams }: { searchParams: PageProps<"/admin/bookings">["searchParams"] }) {
  // Check here, next to the data: layouts render in parallel with pages,
  // so a check in admin/layout.tsx alone does NOT stop this query running.
  await requireRole("ADMIN", "/admin/bookings");
  await connection();
  await releaseExpiredHolds();
  const requested = (await searchParams).status;
  const status = TABS.find((t) => t.status === requested)?.status ?? "PENDING";

  const [blocks, bookings, counts] = await Promise.all([
    loadBlocks(),
    db.booking.findMany({
      where: { status },
      orderBy: status === "PENDING" ? { holdExpiresAt: "asc" } : { availability: { startsAt: "asc" } },
      take: 200,
      include: {
        tour: { select: { id: true, title: true, timezone: true, durationMinutes: true, destination: { select: { country: true } } } },
        availability: { select: { startsAt: true } },
        review: { select: { rating: true } },
      },
    }),
    db.booking.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: BookingStatus) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <>
      <StatusTabs label="Booking status" tabs={TABS} current={status} countOf={countOf} href={(st) => `/admin/bookings?status=${st}`} />

      {bookings.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="No bookings here" text="New booking requests from the tour pages show up under “Waiting for confirmation”." />
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-ink/5">
          <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1.2fr)_110px_minmax(0,1fr)] gap-4 border-b border-ink/5 bg-ink/[0.02] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ink/45 lg:grid">
            <span>Tour & date</span>
            <span>Guest</span>
            <span>Total</span>
            <span className="text-right">Actions</span>
          </div>
          <ul className="divide-y divide-ink/5">
              {bookings.map((b) => {
                const tz = b.tour.timezone;
                const phone = b.leadPhone.replace(/\D/g, "");
                const askForReview = canReview({
                  status: b.status, startsAt: b.availability.startsAt, durationMinutes: b.tour.durationMinutes, hasReview: !!b.review,
                });
                const bookingLink = `${SITE_URL}/bookings/${b.reference}?key=${b.accessToken}`;
                const reviewLink = `${bookingLink}#review`;
                return (
                  <li key={b.id} className="grid gap-3 px-5 py-4 text-sm transition hover:bg-ink/[0.015] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.2fr)_110px_minmax(0,1fr)] lg:items-start lg:gap-4">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-brand-700">{b.reference}</span>
                        {status === "PENDING" && b.holdExpiresAt && (
                          <Badge tone="gold"><Clock className="size-3" /> held to {formatDay(b.holdExpiresAt, tz)} {formatTime(b.holdExpiresAt, tz)}</Badge>
                        )}
                        {status === "PENDING" && isDepartureBlocked(blocks, { ...b.tour, country: b.tour.destination.country }, b.availability.startsAt) && (
                          <Badge tone="coral"><CalendarOff className="size-3" /> You blocked this day</Badge>
                        )}
                      </p>
                      <p className="mt-1 font-semibold text-ink">{b.tour.title}</p>
                      <p className="flex items-center gap-1.5 text-ink/55"><CalendarDays className="size-3.5" /> {formatDay(b.availability.startsAt, tz)} · {formatTime(b.availability.startsAt, tz)}</p>
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{b.leadName}</p>
                      <p className="text-ink/55">{b.adults + b.children} guest{b.adults + b.children === 1 ? "" : "s"}{b.leadCountry && ` · ${b.leadCountry}`}</p>
                      <a href={`https://wa.me/${phone}?text=${encodeURIComponent(guestMessage({
                        status: b.status, leadName: b.leadName, reference: b.reference, tourTitle: b.tour.title,
                        when: `${formatDay(b.availability.startsAt, tz)} · ${formatTime(b.availability.startsAt, tz)}`,
                        guests: describeGuests(b.adults, b.children), total: formatPrice(b.total.toNumber(), b.currency),
                        pickupLocation: b.pickupLocation, bookingLink,
                      }))}`}
                        target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 font-medium text-[#128C7E] hover:underline">
                        <WhatsAppIcon className="size-4" /> {b.leadPhone}
                      </a>
                      {b.pickupLocation && <p className="text-ink/55">Pickup: {b.pickupLocation}</p>}
                      {b.specialRequest && <p className="mt-1 rounded-lg bg-sand-50 px-2.5 py-1.5 text-ink/65 italic">“{b.specialRequest}”</p>}
                    </div>
                    <p className="text-base font-bold tabular-nums text-ink">{formatPrice(b.total.toNumber(), b.currency)}</p>
                    <div className="flex flex-wrap gap-2 lg:justify-end">
                        {askForReview && (
                          <a
                            href={`https://wa.me/${phone}?text=${encodeURIComponent(reviewRequestMessage(b.leadName, b.tour.title, reviewLink))}`}
                            target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 rounded-lg bg-gold-500 px-3 py-2 font-medium text-white hover:opacity-90"
                          >
                            <Star className="size-4" /> Ask for review
                          </a>
                        )}
                        {b.review && (
                          <Badge tone="gold"><Star className="size-3.5 fill-gold-500 text-gold-500" /> Reviewed {b.review.rating}/5</Badge>
                        )}
                        {b.status === "PENDING" && (
                          <form action={confirmBookingAction}>
                            <input type="hidden" name="id" value={b.id} />
                            <button className="flex items-center gap-1 rounded-lg bg-palm-600 px-3 py-2 font-semibold text-white shadow-sm hover:opacity-90">
                              <Check className="size-4" /> Confirm
                            </button>
                          </form>
                        )}
                        {(b.status === "PENDING" || b.status === "CONFIRMED") && (
                          <form action={cancelBookingAction}>
                            <input type="hidden" name="id" value={b.id} />
                            <button className="flex items-center gap-1 rounded-lg px-3 py-2 font-medium text-coral-600 ring-1 ring-coral-500/30 hover:bg-coral-500/10">
                              <X className="size-4" /> Cancel
                            </button>
                          </form>
                        )}
                    </div>
                  </li>
                );
              })}
          </ul>
        </div>
      )}
    </>
  );
}
