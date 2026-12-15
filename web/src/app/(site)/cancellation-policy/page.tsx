import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { business, isVisible } from "@/config/business";
import { LegalContactList, LegalPage, type LegalSection } from "@/components/info-page";

export const metadata: Metadata = {
  title: "Cancellation policy",
  description: "Free cancellation on every tour up to the time shown, how to cancel, late cancellations, refunds and what happens if we cancel.",
  alternates: { canonical: "/cancellation-policy" },
};

/** Booked → free to cancel → late → tour starts, as one bar. */
function Timeline() {
  const steps = [
    { label: "You book", note: "Pay nothing now", tone: "bg-palm-600" },
    { label: "Free cancellation", note: "Until the time on your booking (usually 24h before)", tone: "bg-palm-600" },
    { label: "Late cancellation", note: "Charges may apply", tone: "bg-gold-500" },
    { label: "Tour starts", note: "No-shows may be charged", tone: "bg-coral-500" },
  ];
  return (
    <div className="mt-6 rounded-2xl bg-sand-50 p-5 ring-1 ring-ink/5 sm:p-6">
      <div aria-hidden className="flex h-2 overflow-hidden rounded-full">
        <span className="w-3/5 bg-palm-600 motion-safe:animate-[route-draw_1.2s_cubic-bezier(0.22,1,0.36,1)_both]" />
        <span className="w-1/4 bg-gold-500 motion-safe:animate-[route-draw_1.2s_0.3s_cubic-bezier(0.22,1,0.36,1)_both]" />
        <span className="flex-1 bg-coral-500 motion-safe:animate-[route-draw_1.2s_0.5s_cubic-bezier(0.22,1,0.36,1)_both]" />
      </div>
      <ol className="mt-5 grid gap-4 sm:grid-cols-4">
        {steps.map((s) => (
          <li key={s.label} className="flex gap-2.5 sm:block">
            <span className={`mt-1.5 block size-2.5 shrink-0 rounded-full ${s.tone}`} />
            <span>
              <span className="block font-semibold text-ink sm:mt-2">{s.label}</span>
              <span className="block text-sm text-ink/60">{s.note}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function CancellationPolicyPage() {
  const { policies } = business;
  if (!isVisible(policies)) notFound();

  const sections: LegalSection[] = [
    {
      id: "free",
      title: "Free cancellation",
      body: (
        <>
          <p>
            Every tour can be cancelled for free up to a set time before it starts. That time is shown on the tour page (usually 24 hours before)
            and, after you book, on your booking page as an exact date and time in Sri Lanka time.
          </p>
          <Timeline />
        </>
      ),
    },
    {
      id: "how",
      title: "How to cancel",
      body: (
        <ul>
          <li>Message us on WhatsApp with your booking reference (it starts with &ldquo;RJ-&rdquo;), or reply to your booking email.</li>
          <li>The time your message reaches us is the time of cancellation.</li>
          <li>We&apos;ll confirm the cancellation and any refund in writing.</li>
        </ul>
      ),
    },
    {
      id: "late",
      title: "Late cancellations and no-shows",
      body: <p>{policies.lateCancellation}</p>,
    },
    {
      id: "changes",
      title: "Changing your date",
      body: (
        <p>
          Want a different day instead of cancelling? Ask us. Before the free-cancellation time we&apos;ll move you at no cost if there are seats.
          After it, we&apos;ll still try our best to help.
        </p>
      ),
    },
    {
      id: "we-cancel",
      title: "If we cancel",
      body: (
        <p>
          If we have to cancel because of weather, safety, too few guests or anything else, you choose: another date, a similar tour, or a full
          refund of everything you paid for that tour.
        </p>
      ),
    },
    {
      id: "refunds",
      title: "Refunds",
      body: <p>{policies.refunds}</p>,
    },
    {
      id: "tailor-made",
      title: "Tailor-made trips",
      body: (
        <p>
          Multi-day trips planned with you (through <Link href="/plan-trip">Plan my trip</Link>) include hotels and other bookings we make on your
          behalf. Their cancellation terms are agreed with you in writing before you confirm the trip.
        </p>
      ),
    },
    {
      id: "contact",
      title: "Contact us",
      body: <LegalContactList />,
    },
  ];

  return (
    <LegalPage
      title="Cancellation policy"
      intro="Plans change. Here's exactly when you can cancel for free, and what happens after that."
      updated={policies.lastUpdated}
      draft={!policies.published}
      sections={sections}
    />
  );
}
