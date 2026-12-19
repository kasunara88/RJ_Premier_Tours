import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { AlertTriangle, ArrowLeft, CalendarDays, CalendarX, Clock, MapPin, ShieldCheck, Users, Wallet } from "lucide-react";
import { z } from "zod";
import { isDepartureBlocked, loadBlocks } from "@/lib/blocked-dates";
import { db } from "@/lib/db";
import { formatDay, formatDuration, formatTime } from "@/lib/format";
import { calculatePrice } from "@/lib/pricing";
import { tourEnquiry } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/whatsapp";
import { TravellerDetailsForm } from "@/components/traveller-details-form";
import { releaseExpiredHolds } from "@/lib/bookings";
import { getSession } from "@/lib/session";
import { bookingRules } from "@/config/booking";
import { BookingSteps } from "@/components/booking-steps";
import { TourImage } from "@/components/tour-image";
import { cancellationLine, cancellationTerms } from "@/lib/cancellation";
import { ChargedIn, Money } from "@/components/currency";

export const metadata: Metadata = { title: "Your booking", robots: { index: false } };

const selectionSchema = z.object({
  departure: z.string().min(1).max(40),
  adults: z.coerce.number().int().min(1).max(50),
  children: z.coerce.number().int().min(0).max(50).default(0),
  extras: z
    .string()
    .max(500)
    .optional()
    .transform((s) => (s ? s.split(",").filter(Boolean).slice(0, 20) : [])),
});

export default function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  return (
    <main className="flex-1">
      <Suspense fallback={<div className="mx-auto mt-10 h-96 max-w-5xl animate-pulse rounded-card bg-white" />}>
        <Checkout searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

/**
 * Step 1 of checkout: the server re-reads the departure and prices from the
 * database (never trusts the browser), then shows the summary.
 * Step 2 (traveller details + Stripe / PayHere payment) plugs in below.
 */
async function Checkout({ searchParams }: { searchParams: PageProps<"/checkout">["searchParams"] }) {
  await connection();
  const raw = Object.fromEntries(Object.entries(await searchParams).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const parsed = selectionSchema.safeParse(raw);
  if (!parsed.success) return <Problem message="That booking link is incomplete. Please pick your date again." />;
  const sel = parsed.data;

  await releaseExpiredHolds();
  const departure = await db.tourAvailability.findUnique({
    where: { id: sel.departure },
    include: {
      tour: {
        include: {
          extras: true,
          destination: { select: { name: true, country: true } },
          images: { select: { key: true, alt: true }, orderBy: { position: "asc" }, take: 1 },
        },
      },
    },
  });
  if (
    !departure || departure.isClosed || departure.startsAt <= new Date() || departure.tour.status !== "PUBLISHED" ||
    isDepartureBlocked(await loadBlocks(), { ...departure.tour, country: departure.tour.destination.country }, departure.startsAt)
  ) {
    return <Problem message="That departure is no longer available. Please choose another date." />;
  }

  const { tour } = departure;
  const isPrivate = tour.groupPrices.length > 0;
  // A private departure is either free (the whole vehicle) or already taken.
  const spotsLeft = isPrivate && departure.booked > 0 ? 0 : departure.capacity - departure.booked;
  const guests = sel.adults + sel.children;
  if (guests > spotsLeft) {
    return <Problem slug={tour.slug} message={`Only ${spotsLeft} spots are left on that departure. Please adjust your group or pick another date.`} />;
  }

  const extras = tour.extras
    .filter((e) => sel.extras.includes(e.id))
    .map((e) => ({ name: e.name, price: e.price.toNumber(), perGuest: e.perGuest }));
  const price = calculatePrice({
    adults: sel.adults,
    children: sel.children,
    adultPrice: (departure.priceOverride ?? tour.basePrice).toNumber(),
    childPrice: tour.childPrice?.toNumber() ?? null,
    groupPrices: tour.groupPrices.map((p) => p.toNumber()),
    extras,
    depositPercent: tour.depositPercent,
  });
  const cancel = cancellationTerms(departure.startsAt, tour.freeCancelHours, tour.timezone);
  const user = (await getSession())?.user;
  const guestText = `${sel.adults} adult${sel.adults > 1 ? "s" : ""}${sel.children > 0 ? `, ${sel.children} child${sel.children > 1 ? "ren" : ""}` : ""}`;

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_380px]">
      <section>
        <BookingSteps current={0} />
        <h1 className="mt-7 text-3xl text-brand-900 sm:text-4xl">Almost there</h1>
        <p className="mt-2 text-ink/65">Your seats are held the moment you send this. You pay nothing now.</p>

        {/* The tour they picked */}
        <div className="mt-6 overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-ink/5 sm:flex">
          <div className="relative aspect-[16/9] shrink-0 sm:aspect-auto sm:w-56">
            <TourImage image={tour.images[0] ?? null} slug={tour.slug} title={tour.title} sizes="(min-width: 640px) 224px, 100vw" />
          </div>
          <div className="min-w-0 flex-1 p-5 sm:p-6">
            <p className="flex items-center gap-1.5 text-sm font-medium text-brand-500"><MapPin className="size-4" /> {tour.destination.name}</p>
            <h2 className="mt-1 text-xl font-bold text-brand-900">{tour.title}</h2>
            <ul className="mt-4 grid gap-2.5 text-sm text-ink/80 sm:grid-cols-2">
              <li className="flex items-center gap-2"><CalendarDays className="size-4 text-brand-500" /> {formatDay(departure.startsAt, tour.timezone)}</li>
              <li className="flex items-center gap-2"><Clock className="size-4 text-brand-500" /> {formatTime(departure.startsAt, tour.timezone)} · {formatDuration(tour.durationMinutes)}</li>
              <li className="flex items-center gap-2"><Users className="size-4 text-brand-500" /> {guestText}</li>
            </ul>
            <p className={`mt-4 flex items-start gap-2 rounded-xl px-3 py-2 text-sm ${cancel.free ? "bg-palm-600/10 text-palm-600" : "bg-gold-500/15 text-gold-700"}`}>
              {cancel.free ? <ShieldCheck className="mt-0.5 size-4 shrink-0" /> : <AlertTriangle className="mt-0.5 size-4 shrink-0" />}
              {cancellationLine(cancel)}
            </p>
          </div>
        </div>

        <TravellerDetailsForm
          selection={sel}
          defaults={{ name: user?.name, email: user?.email }}
          freeCancelUntil={cancel.free ? `${cancel.until} (${cancel.timeLabel})` : null}
        />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <Link href={`/tours/${tour.slug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-500">
            <ArrowLeft className="size-4" /> Change date or guests
          </Link>
          <WhatsAppButton
            country={tour.destination.country}
            variant="outline"
            label="Question about this booking?"
            className="rounded-full! text-sm"
            message={tourEnquiry(tour.title, {
              date: `${formatDay(departure.startsAt, tour.timezone)} ${formatTime(departure.startsAt, tour.timezone)}`,
              guests,
            })}
          />
        </div>
      </section>

      {/* Price and what happens next */}
      <aside className="h-fit space-y-4 lg:sticky lg:top-24">
        <div className="rounded-card bg-white p-6 shadow-sm ring-1 ring-ink/5">
          <h2 className="text-lg font-bold text-brand-900">Price summary</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            {price.lines.map((l) => (
              <div key={l.label} className="flex justify-between gap-4">
                <dt className="text-ink/65">{l.label}</dt>
                <dd className="font-medium"><Money amount={l.amount} currency={tour.currency} /></dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex items-baseline justify-between border-t border-ink/10 pt-4">
            <span className="font-semibold">Total</span>
            <span className="text-3xl font-bold text-brand-900"><Money amount={price.total} currency={tour.currency} /></span>
          </div>
          <ChargedIn amount={price.total} currency={tour.currency} className="mt-1 text-right" />
          <p className="mt-1 text-right text-xs text-ink/50">All taxes and fees included</p>
          <div className="mt-5 flex gap-3 rounded-2xl bg-palm-600/10 p-4 text-sm text-palm-600">
            <Wallet className="mt-0.5 size-5 shrink-0" />
            <p><span className="font-semibold">Pay nothing now.</span> We hold your seats for up to {bookingRules.holdHours} hours and arrange payment when we confirm with you.</p>
          </div>
        </div>

        <div className="rounded-card bg-brand-900 p-6 text-white">
          <h2 className="font-bold">What happens next</h2>
          <ol className="mt-4 space-y-4 text-sm">
            {[
              ["Send your request", "Your seats are held straight away and you get a booking reference."],
              ["Confirm on WhatsApp", "Tap one button to send us your booking. A real person replies."],
              ["We sort the details", "Pickup time, place and how you'd like to pay, all on WhatsApp."],
            ].map(([title, text], i) => (
              <li key={title} className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold-300 text-xs font-bold text-brand-950">{i + 1}</span>
                <span><span className="block font-semibold">{title}</span><span className="text-white/70">{text}</span></span>
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  );
}

function Problem({ message, slug }: { message: string; slug?: string }) {
  return (
    <div className="mx-auto max-w-lg px-6 py-20 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-gold-500/15 text-gold-700"><CalendarX className="size-7" /></span>
      <h1 className="mt-5 text-3xl text-brand-900">Let&apos;s try that again</h1>
      <p className="mt-3 text-ink/70">{message}</p>
      <Link href={slug ? `/tours/${slug}` : "/tours"} className="mt-6 inline-block rounded-full bg-coral-500 px-6 py-3 font-semibold text-white transition hover:bg-coral-600">
        {slug ? "Back to the tour" : "Browse tours"}
      </Link>
    </div>
  );
}
