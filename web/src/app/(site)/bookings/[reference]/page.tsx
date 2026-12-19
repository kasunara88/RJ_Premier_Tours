import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AlertTriangle, ArrowUpRight, BadgeCheck, Bookmark, CalendarDays, CircleX, Clock, Hourglass, LayoutDashboard, MapPin, ShieldCheck, Star, Users } from "lucide-react";
import { BookingSteps } from "@/components/booking-steps";
import { CopyButton } from "@/components/copy-button";
import { TourImage } from "@/components/tour-image";
import { cancellationLine, cancellationTerms } from "@/lib/cancellation";
import { bookingWhatsAppMessage, describeGuests } from "@/lib/booking-messages";
import { WhatsAppButton } from "@/components/whatsapp";
import { getBookingForViewer } from "@/lib/bookings";
import { formatDay, formatDuration, formatPrice, formatTime } from "@/lib/format";
import { getSession } from "@/lib/session";
import { whatsappEnabled } from "@/lib/whatsapp";
import { ReviewForm } from "@/components/review-form";
import { emailDashboardLink } from "./actions";
import { maskEmail } from "@/lib/accounts";
import { canReview, publicFirstName } from "@/lib/reviews";
import { business, isVisible } from "@/config/business";
import { ChargedIn, Money } from "@/components/currency";
import { timeLabelFor } from "@/config/countries";

export const metadata: Metadata = {
  title: "Your booking",
  robots: { index: false, follow: false },
  // The URL holds the booking key: never send it to other sites.
  referrer: "no-referrer",
};

export default function BookingPage(props: PageProps<"/bookings/[reference]">) {
  return (
    <main className="flex-1">
      <Suspense fallback={<div className="mx-auto mt-10 h-96 max-w-4xl animate-pulse rounded-card bg-white" />}>
        <BookingView {...props} />
      </Suspense>
    </main>
  );
}

async function BookingView({ params, searchParams }: PageProps<"/bookings/[reference]">) {
  await connection();
  const { reference } = await params;
  const key = (await searchParams).key;
  const session = await getSession();
  const b = await getBookingForViewer(reference.toUpperCase(), {
    token: typeof key === "string" ? key : undefined,
    userId: session?.user?.id,
  });
  // Same "not found" for wrong key and unknown reference, so references can't be probed.
  if (!b) notFound();

  const tz = b.tour.timezone;
  const startsAt = b.availability.startsAt;
  const when = `${formatDay(startsAt, tz)} at ${formatTime(startsAt, tz)}`;
  const guests = describeGuests(b.adults, b.children);
  const total = formatPrice(b.total, b.currency);
  const holdUntil = b.holdExpiresAt ? `${formatDay(b.holdExpiresAt, tz)}, ${formatTime(b.holdExpiresAt, tz)}` : null;

  const confirmMessage = bookingWhatsAppMessage({
    reference: b.reference, tourTitle: b.tour.title, when, guests, total, leadName: b.leadName, pickupLocation: b.pickupLocation,
  });

  const status = {
    PENDING: {
      icon: Hourglass,
      tone: "bg-gold-300/20 text-ink ring-gold-500/30",
      title: "Request received: your seats are held",
      text: whatsappEnabled
        ? `Send us your booking on WhatsApp to confirm it. We'll hold your seats until ${holdUntil} (${timeLabelFor(tz)}).`
        : `We'll contact you on WhatsApp to confirm. Your seats are held until ${holdUntil} (${timeLabelFor(tz)}).`,
    },
    CONFIRMED: { icon: BadgeCheck, tone: "bg-palm-600/10 text-ink ring-palm-600/40", title: "Booking confirmed", text: "You're all set. We'll send your pickup details on WhatsApp before the tour." },
    EXPIRED: { icon: CircleX, tone: "bg-coral-500/10 text-ink ring-coral-500/40", title: "This hold has expired", text: "We didn't confirm this request in time, so the seats were released. You're welcome to book again." },
    CANCELLED: { icon: CircleX, tone: "bg-coral-500/10 text-ink ring-coral-500/40", title: "Booking cancelled", text: "This booking has been cancelled." },
    COMPLETED: { icon: BadgeCheck, tone: "bg-palm-600/10 text-ink ring-palm-600/40", title: "Tour completed", text: "Thank you for travelling with us!" },
    REFUNDED: { icon: CircleX, tone: "bg-brand-50 text-ink ring-brand-100", title: "Booking refunded", text: "This booking has been refunded." },
  }[b.status];
  const StatusIcon = status.icon;

  const active = b.status === "PENDING" || b.status === "CONFIRMED";
  const cancel = active && startsAt > new Date() ? cancellationTerms(startsAt, b.tour.freeCancelHours, tz) : null;
  const step = b.status === "PENDING" ? 1 : b.status === "CONFIRMED" || b.status === "COMPLETED" ? 2 : null;
  const reviewable = canReview({ status: b.status, startsAt, durationMinutes: b.tour.durationMinutes, hasReview: !!b.review });
  const google = isVisible(business.trust) ? business.trust.google : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
      {step !== null && <BookingSteps current={step} />}

      <div className="mt-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ink/55">Booking reference</p>
          <h1 className="font-mono text-4xl font-bold tracking-wider text-brand-900 sm:text-5xl">{b.reference}</h1>
        </div>
        <CopyButton value={b.reference} label="Copy reference" />
      </div>

      <div className={`mt-6 rounded-card p-6 ring-1 sm:p-8 ${status.tone}`}>
        <p className="flex items-center gap-2.5 text-xl font-bold text-brand-900"><StatusIcon className="size-6 shrink-0" /> {status.title}</p>
        <p className="mt-2 text-ink/75">{status.text}</p>
        {b.status === "PENDING" && (
          <WhatsAppButton country={b.tour.destination.country} message={confirmMessage} label="Confirm on WhatsApp"
            className="mt-5 w-full rounded-full! py-4! text-lg shadow-lg shadow-[#25D366]/25 sm:w-auto sm:px-10!" />
        )}
        {(b.status === "EXPIRED" || b.status === "CANCELLED") && (
          <Link href={`/tours/${b.tour.slug}`} className="mt-5 inline-block rounded-full bg-coral-500 px-6 py-3 font-semibold text-white transition hover:bg-coral-600">
            Book this tour again
          </Link>
        )}
      </div>

      {reviewable && (
        <section id="review" className="mt-8 scroll-mt-24 rounded-card bg-white p-6 shadow-lg ring-2 ring-gold-300/60 sm:p-8">
          <ReviewForm
            reference={b.reference}
            accessKey={typeof key === "string" ? key : undefined}
            firstName={publicFirstName(b.leadName)}
            tourTitle={b.tour.title}
          />
        </section>
      )}

      {b.review && (
        <section id="review" className="mt-8 scroll-mt-24 rounded-card bg-white p-6 shadow-sm ring-1 ring-ink/5 motion-safe:animate-[step-in_0.4s_cubic-bezier(0.22,1,0.36,1)_both] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-700">Your review</p>
              <h2 className="mt-1 text-2xl font-bold text-brand-900">Thank you, {publicFirstName(b.leadName)}!</h2>
            </div>
            <div className="flex gap-0.5" role="img" aria-label={`${b.review.rating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} aria-hidden style={{ animationDelay: `${n * 80}ms` }}
                  className={`size-6 motion-safe:animate-[pop_0.5s_both] ${n <= b.review!.rating ? "fill-gold-500 text-gold-500" : "text-brand-100"}`} />
              ))}
            </div>
          </div>
          <blockquote className="mt-4 border-l-4 border-gold-300 pl-4">
            {b.review.title && <p className="font-semibold">{b.review.title}</p>}
            <p className="mt-1 whitespace-pre-line text-ink/75">{b.review.body}</p>
          </blockquote>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink/55">
              {b.review.published ? (
                <>It&apos;s live on the <Link href={`/tours/${b.tour.slug}#reviews`} className="font-semibold text-brand-700 hover:underline">tour page</Link>, helping other travellers.</>
              ) : (
                "Our team has read your feedback. Thank you for telling us."
              )}
            </p>
            {google?.url && b.review.rating >= 4 && (
              <a href={google.url} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-900">
                Share it on Google too <ArrowUpRight className="size-4" />
              </a>
            )}
          </div>
        </section>
      )}

      <section className="mt-8 overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-ink/5">
        <Link href={`/tours/${b.tour.slug}`} className="group relative block aspect-[4/3] overflow-hidden sm:aspect-[21/9]">
          <TourImage image={b.tour.images[0] ?? null} slug={b.tour.slug} title={b.tour.title} sizes="(min-width: 896px) 896px, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-950/80 via-brand-950/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
            <p className="flex items-center gap-1.5 text-sm font-medium text-white/80"><MapPin className="size-4" /> {b.tour.destination.name}</p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">{b.tour.title}</h2>
          </div>
        </Link>

        <div className="p-5 sm:p-8">
          <ul className="grid gap-3 text-sm text-ink/80 sm:grid-cols-2">
            <li className="flex items-center gap-2"><CalendarDays className="size-4 text-brand-500" /> {formatDay(startsAt, tz)}</li>
            <li className="flex items-center gap-2"><Clock className="size-4 text-brand-500" /> {formatTime(startsAt, tz)} local time · {formatDuration(b.tour.durationMinutes)}</li>
            <li className="flex items-center gap-2"><Users className="size-4 text-brand-500" /> {guests}</li>
            <li className="flex items-center gap-2"><MapPin className="size-4 text-brand-500" /> {b.pickupLocation ?? b.tour.meetingPoint ?? "Pickup to be arranged on WhatsApp"}</li>
          </ul>

          {cancel && (
            <p className={`mt-5 flex items-start gap-2 rounded-xl px-3 py-2 text-sm ${cancel.free ? "bg-palm-600/10 text-palm-600" : "bg-gold-500/15 text-gold-700"}`}>
              {cancel.free ? <ShieldCheck className="mt-0.5 size-4 shrink-0" /> : <AlertTriangle className="mt-0.5 size-4 shrink-0" />}
              {cancellationLine(cancel)}
            </p>
          )}

          <dl className="mt-6 space-y-2.5 border-t border-ink/10 pt-5 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-ink/60">Lead traveller</dt><dd className="font-medium">{b.leadName}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink/60">WhatsApp</dt><dd className="font-medium">{b.leadPhone}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink/60">Email</dt><dd className="truncate font-medium">{b.leadEmail}</dd></div>
            {b.extras.map((x) => (
              <div key={x.name} className="flex justify-between gap-4"><dt className="text-ink/60">{x.name} × {x.quantity}</dt><dd className="font-medium"><Money amount={x.unitPrice * x.quantity} currency={b.currency} /></dd></div>
            ))}
            <div className="flex items-baseline justify-between gap-4 border-t border-ink/10 pt-4">
              <dt className="font-semibold">Total</dt><dd className="text-2xl font-bold text-brand-900"><Money amount={b.total} currency={b.currency} /></dd>
            </div>
            <ChargedIn amount={b.total} currency={b.currency} className="text-right" />
            {b.status === "PENDING" && <p className="text-right text-xs text-ink/50">Nothing to pay yet: we arrange payment when we confirm.</p>}
          </dl>
          {b.specialRequest && <p className="mt-5 rounded-xl bg-sand-50 p-4 text-sm italic text-ink/70">“{b.specialRequest}”</p>}
        </div>
      </section>

      {!session?.user && typeof key === "string" && (
        <form
          action={emailDashboardLink}
          className="mt-6 flex flex-col gap-4 rounded-card bg-brand-900 p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <input type="hidden" name="reference" value={b.reference} />
          <input type="hidden" name="key" value={key} />
          <div className="flex items-start gap-3">
            <LayoutDashboard className="mt-0.5 size-5 shrink-0 text-gold-300" />
            <div>
              <p className="font-semibold">All your trips in one place</p>
              <p className="text-sm text-white/70">
                We&apos;ll email a sign-in link to {maskEmail(b.leadEmail)}. No password: open it and every booking you made with
                this email appears in your dashboard.
              </p>
            </div>
          </div>
          <button className="shrink-0 rounded-full bg-white px-5 py-2.5 font-semibold text-brand-900 transition hover:bg-gold-300">
            Get my dashboard
          </button>
        </form>
      )}

      <div className="mt-6 flex flex-col gap-4 rounded-card bg-white p-5 text-sm shadow-sm ring-1 ring-ink/5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <p className="flex items-start gap-2.5 text-ink/70">
          <Bookmark className="mt-0.5 size-4 shrink-0 text-brand-500" />
          {session?.user
            ? <span>This booking is saved in <Link href="/account" className="font-semibold text-brand-700 hover:underline">My account</Link>.</span>
            : <span>Bookmark this page: its link is your private key to this booking. Don&apos;t share it publicly.</span>}
        </p>
        <WhatsAppButton country={b.tour.destination.country} variant="outline" label="Need help?" className="shrink-0 rounded-full! text-sm"
          message={`Hi RJ Global Travels! I have a question about my booking ${b.reference}.`} />
      </div>
    </div>
  );
}
