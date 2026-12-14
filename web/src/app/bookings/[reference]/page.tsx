import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BadgeCheck, CalendarDays, CircleX, Clock, Hourglass, MapPin, ShieldCheck, Users } from "lucide-react";
import { WhatsAppButton } from "@/components/whatsapp";
import { getBookingForViewer } from "@/lib/bookings";
import { formatDay, formatDuration, formatPrice, formatTime } from "@/lib/format";
import { getSession } from "@/lib/session";
import { whatsappEnabled } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Your booking",
  robots: { index: false, follow: false },
  // The URL holds the booking key: never send it to other sites.
  referrer: "no-referrer",
};

export default function BookingPage(props: PageProps<"/bookings/[reference]">) {
  return (
    <main className="flex-1">
      <Suspense fallback={<div className="mx-auto mt-10 h-96 max-w-3xl animate-pulse rounded-card bg-white" />}>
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
  const guests = `${b.adults} adult${b.adults > 1 ? "s" : ""}${b.children ? `, ${b.children} child${b.children > 1 ? "ren" : ""}` : ""}`;
  const total = formatPrice(b.total, b.currency);
  const holdUntil = b.holdExpiresAt ? `${formatDay(b.holdExpiresAt, tz)}, ${formatTime(b.holdExpiresAt, tz)}` : null;

  const confirmMessage =
    `Hi RJ Premier Tours! Please confirm my booking ${b.reference}: ` +
    `"${b.tour.title}", ${when}, ${guests}. Total ${total}. Name: ${b.leadName}.` +
    (b.pickupLocation ? ` Pickup: ${b.pickupLocation}.` : "");

  const status = {
    PENDING: {
      icon: Hourglass,
      tone: "bg-gold-500/10 text-ink ring-gold-500/40",
      title: "Request received: your seats are held",
      text: whatsappEnabled
        ? `Send us your booking on WhatsApp to confirm it. We'll hold your seats until ${holdUntil} (Sri Lanka time).`
        : `We'll contact you on WhatsApp to confirm. Your seats are held until ${holdUntil} (Sri Lanka time).`,
    },
    CONFIRMED: { icon: BadgeCheck, tone: "bg-palm-600/10 text-ink ring-palm-600/40", title: "Booking confirmed", text: "You're all set. We'll send your pickup details on WhatsApp before the tour." },
    EXPIRED: { icon: CircleX, tone: "bg-coral-500/10 text-ink ring-coral-500/40", title: "This hold has expired", text: "We didn't confirm this request in time, so the seats were released. You're welcome to book again." },
    CANCELLED: { icon: CircleX, tone: "bg-coral-500/10 text-ink ring-coral-500/40", title: "Booking cancelled", text: "This booking has been cancelled." },
    COMPLETED: { icon: BadgeCheck, tone: "bg-palm-600/10 text-ink ring-palm-600/40", title: "Tour completed", text: "Thank you for travelling with us!" },
    REFUNDED: { icon: CircleX, tone: "bg-brand-50 text-ink ring-brand-100", title: "Booking refunded", text: "This booking has been refunded." },
  }[b.status];
  const StatusIcon = status.icon;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <p className="text-sm text-ink/50">Booking reference</p>
      <h1 className="font-display text-4xl tracking-wide text-brand-700">{b.reference}</h1>

      <div className={`mt-6 rounded-card p-6 ring-1 ${status.tone}`}>
        <p className="flex items-center gap-2 font-display text-xl"><StatusIcon className="size-6" /> {status.title}</p>
        <p className="mt-2 text-ink/70">{status.text}</p>
        {b.status === "PENDING" && (
          <WhatsAppButton message={confirmMessage} label="Confirm on WhatsApp" className="mt-5 w-full py-3.5 text-lg sm:w-auto sm:px-8" />
        )}
        {(b.status === "EXPIRED" || b.status === "CANCELLED") && (
          <Link href={`/tours/${b.tour.slug}`} className="mt-5 inline-block rounded-lg bg-coral-500 px-5 py-2.5 font-semibold text-white hover:bg-coral-600">
            Book this tour again
          </Link>
        )}
      </div>

      <section className="mt-8 rounded-card bg-white p-6 shadow-sm">
        <h2 className="font-display text-2xl text-brand-700">{b.tour.title}</h2>
        <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <li className="flex items-center gap-2"><CalendarDays className="size-4 text-brand-500" /> {formatDay(startsAt, tz)}</li>
          <li className="flex items-center gap-2"><Clock className="size-4 text-brand-500" /> {formatTime(startsAt, tz)} local time · {formatDuration(b.tour.durationMinutes)}</li>
          <li className="flex items-center gap-2"><Users className="size-4 text-brand-500" /> {guests}</li>
          <li className="flex items-center gap-2"><MapPin className="size-4 text-brand-500" /> {b.pickupLocation ?? b.tour.meetingPoint ?? "Pickup to be arranged on WhatsApp"}</li>
        </ul>

        <dl className="mt-6 space-y-2 border-t border-brand-100 pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-ink/60">Lead traveller</dt><dd>{b.leadName}</dd></div>
          <div className="flex justify-between"><dt className="text-ink/60">WhatsApp</dt><dd>{b.leadPhone}</dd></div>
          <div className="flex justify-between"><dt className="text-ink/60">Email</dt><dd>{b.leadEmail}</dd></div>
          {b.extras.map((x) => (
            <div key={x.name} className="flex justify-between"><dt className="text-ink/60">{x.name} × {x.quantity}</dt><dd>{formatPrice(x.unitPrice * x.quantity, b.currency)}</dd></div>
          ))}
          <div className="flex justify-between border-t border-brand-100 pt-3 text-base">
            <dt className="font-semibold">Total</dt><dd className="font-semibold text-brand-700">{total}</dd>
          </div>
        </dl>
        {b.specialRequest && <p className="mt-4 rounded-lg bg-sand-50 p-3 text-sm text-ink/70">“{b.specialRequest}”</p>}
      </section>

      <p className="mt-6 flex items-start gap-2 text-sm text-palm-600">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" /> Free cancellation up to {b.tour.freeCancelHours} hours before the tour.
      </p>
      <p className="mt-3 text-sm text-ink/50">
        Bookmark this page: its link is your private key to this booking. Don&apos;t share it publicly.
      </p>
    </div>
  );
}
