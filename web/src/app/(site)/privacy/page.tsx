import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { business, isVisible } from "@/config/business";
import { LegalContactList, LegalPage, type LegalSection } from "@/components/info-page";
import { legalContact } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What personal information RJ Global Travels collects, why, who we share it with, and your rights.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const { policies } = business;
  if (!isVisible(policies)) notFound();
  const { name } = legalContact();

  const sections: LegalSection[] = [
    {
      id: "who",
      title: "Who we are",
      body: (
        <p>
          This website is run by {name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;), a tour company in Sri Lanka. We decide how your
          personal information is used, and we&apos;re responsible for looking after it.
        </p>
      ),
    },
    {
      id: "what",
      title: "What we collect",
      body: (
        <>
          <h3>When you book a tour</h3>
          <p>Your name, email address and WhatsApp number, the tour, date and number of guests, any extras, and your hotel or pickup place if you give it.</p>
          <h3>When you ask us to plan a trip</h3>
          <p>Your contact details, travel dates, who is travelling (including children&apos;s ages if you tell us), places and interests, hotel style, pace, rough budget and anything you write in your notes.</p>
          <h3>When you sign in</h3>
          <p>If you sign in with Google, we receive your name, email address and profile picture from Google. If you sign in with an email link, we only store your email address. We never see or store a password.</p>
          <h3>When you message us</h3>
          <p>Messages you send on WhatsApp or by email, so we can help you and keep a record of what we agreed.</p>
          <h3>Technical information</h3>
          <p>Our servers keep short-lived logs (such as IP address and browser type) to keep the site secure and working.</p>
        </>
      ),
    },
    {
      id: "why",
      title: "Why we use it",
      body: (
        <ul>
          <li><strong>To arrange your tour:</strong> to hold seats, confirm your booking, plan pickups, and contact you before and during the tour. This is needed to carry out our agreement with you.</li>
          <li><strong>To plan a trip you asked for:</strong> to send you an itinerary and price.</li>
          <li><strong>To keep your account:</strong> so you can see your bookings when you sign in.</li>
          <li><strong>To keep the site safe:</strong> to stop spam, fraud and seat hoarding. This is our legitimate interest.</li>
          <li><strong>Because the law requires it:</strong> for example, keeping accounting records.</li>
        </ul>
      ),
    },
    {
      id: "marketing",
      title: "Marketing",
      body: (
        <p>
          We don&apos;t send newsletters or offers unless you ask for them. We never sell your personal information to anyone.
        </p>
      ),
    },
    {
      id: "sharing",
      title: "Who we share it with",
      body: (
        <>
          <p>Only with people who need it to run your trip or this website:</p>
          <ul>
            <li>The guide, driver or partner who runs your tour: your name, number of guests, pickup and phone number.</li>
            <li>Our hosting provider, which stores the website and its database.</li>
            <li>Resend, which sends our booking and sign-in emails.</li>
            <li>WhatsApp (Meta), when you chat with us there.</li>
            <li>Google, if you choose to sign in with Google.</li>
            <li>Cloudflare, which stores and delivers the site&apos;s photos.</li>
          </ul>
          <p>Some of these companies store data outside Sri Lanka. We only use well-known providers that protect personal data to a high standard.</p>
        </>
      ),
    },
    {
      id: "cookies",
      title: "Cookies",
      body: (
        <p>
          We only use cookies the site needs to work: one keeps you signed in, and others protect sign-in from misuse. We don&apos;t use advertising
          or tracking cookies, so there&apos;s nothing to accept.
        </p>
      ),
    },
    {
      id: "keeping",
      title: "How long we keep it",
      body: (
        <ul>
          <li>Bookings: for as long as the law requires us to keep business records, then deleted.</li>
          <li>Booking requests that were never confirmed, and trip-planning requests: up to 12 months.</li>
          <li>Your account: until you ask us to delete it.</li>
        </ul>
      ),
    },
    {
      id: "rights",
      title: "Your rights",
      body: (
        <>
          <p>
            Under Sri Lanka&apos;s Personal Data Protection Act, No. 9 of 2022, and, if you live in the UK or EU, the GDPR, you can ask us to:
          </p>
          <ul>
            <li>show you the personal information we hold about you;</li>
            <li>correct anything that&apos;s wrong;</li>
            <li>delete it, unless we must keep it by law;</li>
            <li>stop or limit using it, or give you a copy to take elsewhere.</li>
          </ul>
          <p>Just contact us (below). We&apos;ll reply within one month. You can also complain to your local data protection authority.</p>
        </>
      ),
    },
    {
      id: "security",
      title: "Keeping it safe",
      body: (
        <p>
          The site only works over an encrypted connection (https), access to booking data is limited to our team, and we don&apos;t store card
          details on this website.
        </p>
      ),
    },
    {
      id: "changes",
      title: "Changes to this policy",
      body: <p>If we change how we use your information, we&apos;ll update this page and the date at the top.</p>,
    },
    {
      id: "contact",
      title: "Contact us",
      body: (
        <>
          <p>Questions about your privacy? Get in touch:</p>
          <LegalContactList />
          <p>
            See also our <Link href="/terms">Terms &amp; conditions</Link> and <Link href="/cancellation-policy">Cancellation policy</Link>.
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalPage
      title="Privacy policy"
      intro="What we collect when you book with us, why, and what you can ask us to do with it. In plain English."
      updated={policies.lastUpdated}
      draft={!policies.published}
      sections={sections}
    />
  );
}
