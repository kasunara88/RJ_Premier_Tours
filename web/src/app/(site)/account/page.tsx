import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronRight, Clock, Compass, LogOut, MapPin, Route, Users } from "lucide-react";
import { signOut } from "@/auth";
import { requireUser } from "@/lib/auth-guards";
import { db } from "@/lib/db";
import { formatDay, formatTime } from "@/lib/format";
import { describeWhen, describeWhere, describeWho } from "@/lib/trip-summary";
import { TourImage } from "@/components/tour-image";
import { photos } from "@/config/photos";
import type { BookingStatus, TripRequestStatus } from "@/generated/prisma/enums";
import { Money } from "@/components/currency";

// Waits for the login check before rendering, so private content never flashes.
export const instant = false;

export const metadata: Metadata = { title: "My account", robots: { index: false } };

const bookingBadge: Record<BookingStatus, { label: string; tone: string }> = {
  PENDING: { label: "Waiting for confirmation", tone: "bg-gold-300/30 text-gold-700" },
  CONFIRMED: { label: "Confirmed", tone: "bg-palm-600/10 text-palm-600" },
  COMPLETED: { label: "Completed", tone: "bg-brand-50 text-brand-700" },
  EXPIRED: { label: "Expired", tone: "bg-ink/5 text-ink/55" },
  CANCELLED: { label: "Cancelled", tone: "bg-coral-500/10 text-coral-600" },
  REFUNDED: { label: "Refunded", tone: "bg-ink/5 text-ink/55" },
};

const tripBadge: Record<TripRequestStatus, { label: string; tone: string }> = {
  NEW: { label: "Received", tone: "bg-gold-300/30 text-gold-700" },
  IN_PROGRESS: { label: "Being planned", tone: "bg-brand-50 text-brand-700" },
  QUOTED: { label: "Plan sent", tone: "bg-palm-600/10 text-palm-600" },
  BOOKED: { label: "Booked", tone: "bg-palm-600/10 text-palm-600" },
  CLOSED: { label: "Closed", tone: "bg-ink/5 text-ink/55" },
};

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/" });
}

export default async function AccountPage() {
  const user = await requireUser("/account");
  // Team accounts don't book trips: their home is the admin panel.
  if (user.role === "ADMIN") redirect("/admin");

  const [bookings, trips] = await Promise.all([
    db.booking.findMany({
      where: { userId: user.id },
      orderBy: { availability: { startsAt: "asc" } },
      take: 100,
      select: {
        reference: true, status: true, adults: true, children: true, total: true, currency: true,
        availability: { select: { startsAt: true } },
        tour: {
          select: {
            title: true, slug: true, timezone: true,
            destination: { select: { name: true } },
            images: { select: { key: true, alt: true }, orderBy: { position: "asc" }, take: 1 },
          },
        },
      },
    }),
    db.tripRequest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 }),
  ]);

  const now = new Date();
  const isUpcoming = (b: (typeof bookings)[number]) =>
    (b.status === "PENDING" || b.status === "CONFIRMED") && b.availability.startsAt > now;
  const upcoming = bookings.filter(isUpcoming);
  const past = bookings.filter((b) => !isUpcoming(b)).reverse();
  const firstName = (user.name ?? "").split(" ")[0] || "traveller";

  return (
    <main className="flex-1 bg-sand-50">
      <section className="bg-brand-900 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-4 px-4 py-10 sm:px-8 sm:py-14">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-300">My account</p>
            <h1 className="mt-2 text-3xl sm:text-5xl">Hello, {firstName}</h1>
            <p className="mt-2 text-white/70">{user.email}</p>
          </div>
          <form action={signOutAction}>
            <button className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white/80 ring-1 ring-white/25 transition hover:bg-white/10 hover:text-white">
              <LogOut className="size-4" /> Sign out
            </button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-12 px-4 py-10 sm:px-8 sm:py-14">
        {/* Upcoming */}
        <section aria-labelledby="upcoming-heading">
          <h2 id="upcoming-heading" className="text-2xl text-brand-900">Upcoming trips</h2>
          {upcoming.length > 0 ? (
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {upcoming.map((b) => <li key={b.reference}><BookingCard b={b} /></li>)}
            </ul>
          ) : (
            <EmptyTrips />
          )}
        </section>

        {/* Trip requests */}
        {trips.length > 0 && (
          <section aria-labelledby="requests-heading">
            <h2 id="requests-heading" className="text-2xl text-brand-900">Tailor-made trip requests</h2>
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {trips.map((t) => {
                const trip = {
                  ...t,
                  startDate: t.startDate && t.startDate.toISOString().slice(0, 10),
                  endDate: t.endDate && t.endDate.toISOString().slice(0, 10),
                };
                const badge = tripBadge[t.status];
                return (
                  <li key={t.reference} className="rounded-card bg-white p-5 shadow-sm ring-1 ring-ink/5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <p className="flex items-center gap-2 font-mono text-sm font-semibold text-brand-700"><Route className="size-4" /> {t.reference}</p>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge.tone}`}>{badge.label}</span>
                    </div>
                    <ul className="mt-4 space-y-2 text-sm text-ink/80">
                      <li className="flex gap-2"><CalendarDays className="mt-0.5 size-4 shrink-0 text-brand-500" /> {describeWhen(trip)}</li>
                      <li className="flex gap-2"><Users className="mt-0.5 size-4 shrink-0 text-brand-500" /> {describeWho(trip)}</li>
                      <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-brand-500" /> {describeWhere(trip) || "Open to ideas"}</li>
                    </ul>
                    <p className="mt-4 text-xs text-ink/50">Sent {formatDay(t.createdAt, "Asia/Colombo")}. We&apos;ll reply on WhatsApp or by email.</p>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Past and cancelled */}
        {past.length > 0 && (
          <section aria-labelledby="past-heading">
            <h2 id="past-heading" className="text-2xl text-brand-900">Past and cancelled</h2>
            <ul className="mt-5 divide-y divide-ink/5 overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-ink/5">
              {past.map((b) => {
                const badge = bookingBadge[b.status];
                return (
                  <li key={b.reference}>
                    <Link href={`/bookings/${b.reference}`} className="flex items-center gap-4 px-5 py-4 transition hover:bg-sand-50">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-brand-900">{b.tour.title}</p>
                        <p className="text-sm text-ink/55">{formatDay(b.availability.startsAt, b.tour.timezone)} · {b.reference}</p>
                      </div>
                      <span className={`hidden rounded-full px-2.5 py-1 text-xs font-semibold sm:inline ${badge.tone}`}>{badge.label}</span>
                      <ChevronRight className="size-4 shrink-0 text-ink/30" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <p className="text-sm text-ink/55">
          Booked without signing in? Those bookings are not linked to your account. Open them with the link on your booking page,
          or message us on WhatsApp with your reference.
        </p>
      </div>
    </main>
  );
}

type BookingRow = {
  reference: string;
  status: BookingStatus;
  adults: number;
  children: number;
  total: { toNumber(): number };
  currency: string;
  availability: { startsAt: Date };
  tour: { title: string; slug: string; timezone: string; destination: { name: string }; images: { key: string; alt: string }[] };
};

function BookingCard({ b }: { b: BookingRow }) {
  const badge = bookingBadge[b.status];
  const tz = b.tour.timezone;
  const guests = b.adults + b.children;
  return (
    <Link href={`/bookings/${b.reference}`}
      className="group flex h-full flex-col overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-ink/5 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[16/9] overflow-hidden">
        <TourImage image={b.tour.images[0] ?? null} slug={b.tour.slug} title={b.tour.title} sizes="(min-width: 768px) 480px, 100vw"
          className="object-cover transition duration-500 group-hover:scale-105" />
        <span className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur ${badge.tone} bg-white/90`}>{badge.label}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-sm text-brand-500"><MapPin className="size-4" /> {b.tour.destination.name}</p>
        <h3 className="mt-1 text-lg font-bold text-brand-900">{b.tour.title}</h3>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/70">
          <li className="flex items-center gap-1.5"><CalendarDays className="size-4 text-brand-500" /> {formatDay(b.availability.startsAt, tz)}</li>
          <li className="flex items-center gap-1.5"><Clock className="size-4 text-brand-500" /> {formatTime(b.availability.startsAt, tz)}</li>
          <li className="flex items-center gap-1.5"><Users className="size-4 text-brand-500" /> {guests} {guests === 1 ? "guest" : "guests"}</li>
        </ul>
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="font-mono text-sm text-ink/50">{b.reference}</span>
          <span className="flex items-center gap-1 text-sm font-semibold text-brand-700">
            <Money amount={b.total.toNumber()} currency={b.currency} /> <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function EmptyTrips() {
  const photo = photos.ella;
  return (
    <div className="relative isolate mt-5 overflow-hidden rounded-card bg-brand-900 px-6 py-12 text-center text-white sm:px-12">
      <Image src={photo.src} alt="" fill placeholder="blur" sizes="(min-width: 1024px) 1024px, 100vw" className="-z-10 object-cover opacity-35" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-900/30 to-brand-950/85" />
      <Compass className="mx-auto size-10 text-gold-300" />
      <p className="mt-4 text-2xl font-bold">No upcoming trips yet</p>
      <p className="mx-auto mt-2 max-w-md text-white/75">Find a day tour, or tell us your dates and we&apos;ll plan a whole trip around you.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/tours" className="rounded-full bg-coral-500 px-6 py-3 font-semibold transition hover:bg-coral-600">Browse tours</Link>
        <Link href="/plan-trip" className="rounded-full px-6 py-3 font-semibold ring-1 ring-white/40 transition hover:bg-white/10">Plan my trip</Link>
      </div>
    </div>
  );
}
