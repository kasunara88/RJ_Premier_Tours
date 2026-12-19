import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { business, isVisible } from "@/config/business";
import { bookingRules } from "@/config/booking";
import { LegalContactList, LegalPage, type LegalSection } from "@/components/info-page";
import { legalContact } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms & conditions",
  description: "The terms for booking tours with RJ Global Travels: reservations, prices, payment, changes and responsibilities.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  const { policies } = business;
  if (!isVisible(policies)) notFound();
  const { name } = legalContact();

  const sections: LegalSection[] = [
    {
      id: "about",
      title: "About these terms",
      body: (
        <p>
          These terms apply when you book a tour or trip with {name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) through this website, WhatsApp or
          email. By making a booking you agree to them. Please read them together with our{" "}
          <Link href="/cancellation-policy">Cancellation policy</Link> and <Link href="/privacy">Privacy policy</Link>.
        </p>
      ),
    },
    {
      id: "booking",
      title: "Making a booking",
      body: (
        <ul>
          <li>
            When you request a booking, we hold your seats for up to {bookingRules.holdHours} hours while we confirm the details with you.
            A hold always ends at least {bookingRules.holdEndsBeforeStartMinutes} minutes before the tour starts.
          </li>
          <li>Your booking is confirmed when we tell you so on WhatsApp or by email, and your booking page shows it as confirmed.</li>
          <li>If we can&apos;t confirm in time, the hold ends and the seats are released. You pay nothing.</li>
          <li>To keep seats fair for everyone, one email address can hold up to {bookingRules.maxPendingPerEmail} unconfirmed bookings at a time.</li>
          <li>The person who books must be 18 or over and makes the booking for everyone in the group.</li>
        </ul>
      ),
    },
    {
      id: "prices",
      title: "Prices and payment",
      body: (
        <>
          <p>
            Prices are shown in US dollars, per adult unless it says otherwise, and include what&apos;s listed under &ldquo;What&apos;s
            included&rdquo; on the tour. Anything not listed (such as personal spending, tips or optional entry tickets) is not included.
          </p>
          <p>{policies.payment}</p>
          <p>The price confirmed for your booking won&apos;t go up after we&apos;ve confirmed it.</p>
        </>
      ),
    },
    {
      id: "cancelling",
      title: "Cancelling or changing",
      body: (
        <p>
          You can cancel for free until the time shown on your tour and booking page. After that, late-cancellation charges may apply. All the
          details, including refunds and what happens if we have to cancel, are in our{" "}
          <Link href="/cancellation-policy">Cancellation policy</Link>.
        </p>
      ),
    },
    {
      id: "our-changes",
      title: "Changes we may need to make",
      body: (
        <p>
          Sometimes we need to change a tour because of weather, road conditions, closures, safety or events beyond our control. We&apos;ll tell
          you as soon as we can and offer the closest alternative. If a change makes the tour very different and you don&apos;t want to go, you
          can cancel for a full refund.
        </p>
      ),
    },
    {
      id: "you",
      title: "What we ask of you",
      body: (
        <ul>
          <li>Give us correct contact details and keep your phone on WhatsApp around the tour date.</li>
          <li>Be ready at the meeting point or pickup on time. If you&apos;re late, the tour may have to leave without you.</li>
          <li>Tell us before booking about any health issue, disability or fitness limit that matters for the tour.</li>
          <li>Follow your guide&apos;s safety instructions, respect local customs and dress codes at religious sites, and follow park rules.</li>
          <li>Have valid travel documents (passport and ETA or visa) for Sri Lanka.</li>
        </ul>
      ),
    },
    {
      id: "insurance",
      title: "Travel insurance",
      body: <p>We strongly recommend travel insurance that covers medical costs, accidents, cancellation and personal belongings.</p>,
    },
    {
      id: "responsibility",
      title: "Our responsibility",
      body: (
        <>
          <p>
            We plan every tour with care and work only with drivers and guides we trust. We are responsible for providing the tour as described.
          </p>
          <p>
            We aren&apos;t responsible for loss or damage caused by your own actions, by events beyond our reasonable control, or by services
            you arrange yourself. Nothing in these terms limits any rights you have by law that can&apos;t be limited.
          </p>
        </>
      ),
    },
    {
      id: "reviews",
      title: "Reviews",
      body: <p>Only guests who booked a tour can review it. We don&apos;t edit reviews, but we may remove ones that are abusive or not about the tour.</p>,
    },
    {
      id: "law",
      title: "Law and complaints",
      body: (
        <p>
          These terms are governed by the laws of Sri Lanka. If something goes wrong, tell us straight away (during the tour if you can) so we
          can put it right. Most problems can be fixed on the spot.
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
      title="Terms & conditions"
      intro="The agreement between you and us when you book. We've kept it short and in plain English."
      updated={policies.lastUpdated}
      draft={!policies.published}
      sections={sections}
    />
  );
}
