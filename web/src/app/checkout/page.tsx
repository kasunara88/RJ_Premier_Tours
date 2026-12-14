import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { CalendarDays, Clock, Lock, ShieldCheck, Users } from "lucide-react";
import { z } from "zod";
import { db } from "@/lib/db";
import { formatDay, formatDuration, formatPrice, formatTime } from "@/lib/format";
import { calculatePrice } from "@/lib/pricing";
import { tourEnquiry } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/whatsapp";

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
      <Suspense fallback={<div className="mx-auto mt-10 h-96 max-w-4xl animate-pulse rounded-card bg-white" />}>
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

  const departure = await db.tourAvailability.findUnique({
    where: { id: sel.departure },
    include: { tour: { include: { extras: true, destination: { select: { name: true } } } } },
  });
  if (!departure || departure.isClosed || departure.startsAt <= new Date() || departure.tour.status !== "PUBLISHED") {
    return <Problem message="That departure is no longer available. Please choose another date." />;
  }

  const { tour } = departure;
  const spotsLeft = departure.capacity - departure.booked;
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
    extras,
    depositPercent: tour.depositPercent,
  });
  const cancelBy = new Date(departure.startsAt.getTime() - tour.freeCancelHours * 3_600_000);

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-6 py-10 lg:grid-cols-[1fr_360px]">
      <section>
        <ol className="flex items-center gap-2 text-sm" aria-label="Checkout steps">
          <li className="rounded-full bg-brand-700 px-3 py-1 font-medium text-white">1. Review</li>
          <li className="text-ink/40">→</li>
          <li className="rounded-full bg-brand-50 px-3 py-1 text-ink/50">2. Your details</li>
          <li className="text-ink/40">→</li>
          <li className="rounded-full bg-brand-50 px-3 py-1 text-ink/50">3. Pay</li>
        </ol>

        <h1 className="font-display mt-6 text-3xl text-brand-700">Review your booking</h1>

        <div className="mt-6 rounded-card bg-white p-6 shadow-sm">
          <p className="text-sm text-brand-500">{tour.destination.name}</p>
          <h2 className="font-display text-xl">{tour.title}</h2>
          <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <li className="flex items-center gap-2"><CalendarDays className="size-4 text-brand-500" /> {formatDay(departure.startsAt, tour.timezone)}</li>
            <li className="flex items-center gap-2"><Clock className="size-4 text-brand-500" /> {formatTime(departure.startsAt, tour.timezone)} local time · {formatDuration(tour.durationMinutes)}</li>
            <li className="flex items-center gap-2"><Users className="size-4 text-brand-500" /> {sel.adults} adult{sel.adults > 1 && "s"}{sel.children > 0 && `, ${sel.children} child${sel.children > 1 ? "ren" : ""}`}</li>
            <li className="flex items-center gap-2 text-palm-600"><ShieldCheck className="size-4" /> Free cancellation until {formatDay(cancelBy, tour.timezone)}, {formatTime(cancelBy, tour.timezone)}</li>
          </ul>
        </div>

        <div className="mt-6 rounded-card border-2 border-dashed border-brand-100 p-6 text-center text-ink/60">
          <Lock className="mx-auto size-6 text-brand-500" />
          <p className="mt-2 font-medium text-ink">Traveller details and secure payment come next</p>
          <p className="text-sm">Stripe (cards, Apple Pay, Google Pay) and PayHere will plug in here.</p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <Link href={`/tours/${tour.slug}`} className="text-sm text-brand-700 underline">← Change date or guests</Link>
          <WhatsAppButton
            variant="outline"
            label="Question about this booking?"
            className="text-sm"
            message={tourEnquiry(tour.title, {
              date: `${formatDay(departure.startsAt, tour.timezone)} ${formatTime(departure.startsAt, tour.timezone)}`,
              guests,
            })}
          />
        </div>
      </section>

      <aside className="h-fit rounded-card bg-white p-6 shadow-lg ring-1 ring-brand-100/60 lg:sticky lg:top-6">
        <h2 className="font-display text-xl text-brand-700">Price summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          {price.lines.map((l) => (
            <div key={l.label} className="flex justify-between">
              <dt className="text-ink/70">{l.label}</dt>
              <dd>{formatPrice(l.amount, tour.currency)}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex items-baseline justify-between border-t border-brand-100 pt-4">
          <span className="font-semibold">Total</span>
          <span className="text-2xl font-semibold text-brand-700">{formatPrice(price.total, tour.currency)}</span>
        </div>
        <p className="mt-1 text-right text-xs text-ink/50">All taxes and fees included</p>
        {price.deposit && (
          <div className="mt-4 rounded-lg bg-palm-600/10 p-3 text-sm text-palm-600">
            <p>Pay today: <strong>{formatPrice(price.deposit, tour.currency)}</strong></p>
            <p>Pay on the day: {formatPrice(price.payLater, tour.currency)}</p>
          </div>
        )}
      </aside>
    </div>
  );
}

function Problem({ message, slug }: { message: string; slug?: string }) {
  return (
    <div className="mx-auto max-w-lg px-6 py-20 text-center">
      <h1 className="font-display text-3xl text-brand-700">Let&apos;s try that again</h1>
      <p className="mt-3 text-ink/70">{message}</p>
      <Link href={slug ? `/tours/${slug}` : "/tours"} className="mt-6 inline-block rounded-lg bg-coral-500 px-5 py-2.5 font-semibold text-white hover:bg-coral-600">
        {slug ? "Back to the tour" : "Browse tours"}
      </Link>
    </div>
  );
}
