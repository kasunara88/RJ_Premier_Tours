import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarCheck, MessageCircle, ReceiptText, ShieldCheck } from "lucide-react";
import { business, isVisible, replyPromise } from "@/config/business";
import { bookingRules } from "@/config/booking";
import { photos } from "@/config/photos";
import { PageHero } from "@/components/info-page";
import { DraftFrame } from "@/components/draft-frame";
import { TrustStrip } from "@/components/trust-strip";
import { MeetYourGuide } from "@/components/meet-your-guide";
import { WhatsAppButton } from "@/components/whatsapp";
import { getVerifiedTourCount } from "@/lib/tours";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Who we are: local teams in Sri Lanka and Japan who plan private tours, show clear prices and stay with you on WhatsApp from booking to goodbye.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const verifiedTours = await getVerifiedTourCount();
  const { about, contact } = business;

  const promises = [
    {
      icon: BadgeCheck,
      title: "We check every tour",
      text: "Before a tour goes live, our local team checks it in person. Tours that pass carry the RJ Verified badge, so you know someone has done it before you.",
    },
    {
      icon: ReceiptText,
      title: "The price you see is the price",
      text: "Prices are shown per person, with what's included listed on every tour. No booking fees added at the end.",
    },
    {
      icon: CalendarCheck,
      title: "Reserve now, pay later",
      text: `Request a booking and we hold your seats for up to ${bookingRules.holdHours} hours while we confirm with you on WhatsApp. No card needed to reserve.`,
    },
    {
      icon: ShieldCheck,
      title: "Free cancellation",
      text: "Each tour shows its free-cancellation time (usually 24 hours before). Cancel before then and you pay nothing.",
    },
    {
      icon: MessageCircle,
      title: "A real person, start to finish",
      text: `Message us on WhatsApp and a member of our local team replies, usually ${replyPromise()}.${isVisible(contact) ? ` ${contact.hours}.` : ""}`,
    },
  ];

  return (
    <main className="flex-1 bg-sand-50">
      <PageHero
        photo={photos.stiltFishermen}
        crumb="About us"
        href="/about"
        eyebrow={about.foundedYear && isVisible(about) ? `About us · since ${about.foundedYear}` : "About us"}
        title="Sri Lanka & Japan, shown by"
        accent="people who live there"
        intro="We're a small local team. We list fewer tours than the big booking sites, check every one ourselves, and stay with you on WhatsApp the whole way."
      />

      <TrustStrip verifiedTours={verifiedTours} />

      {isVisible(about) && about.story.length > 0 && (
        <section aria-labelledby="story-heading" className="mx-auto max-w-3xl px-5 pt-20 sm:px-8">
          <DraftFrame draft={!about.published}>
            <div className="p-2">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-700">Our story</p>
              <h2 id="story-heading" className="mt-3 text-3xl text-brand-900 sm:text-4xl">How RJ Global Travels began</h2>
              <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink/80">
                {about.story.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
          </DraftFrame>
        </section>
      )}

      <section aria-labelledby="promise-heading" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-700">How we work</p>
        <h2 id="promise-heading" className="mt-3 max-w-2xl text-3xl text-brand-900 sm:text-4xl">
          Five promises we make to every guest
        </h2>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {promises.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              data-reveal
              style={{ "--reveal-delay": `${i * 70}ms` } as React.CSSProperties}
              className="group relative overflow-hidden rounded-card bg-white p-6 shadow-sm ring-1 ring-ink/5 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span aria-hidden className="absolute -top-3 right-4 font-serif text-7xl font-medium italic text-brand-50 transition group-hover:text-gold-300/30">
                {i + 1}
              </span>
              <span className="relative grid size-11 place-items-center rounded-full bg-brand-50 text-brand-700">
                <Icon className="size-5" />
              </span>
              <h3 className="relative mt-4 text-lg font-semibold text-ink">{title}</h3>
              <p className="relative mt-2 text-ink/65">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <MeetYourGuide />
      <MeetYourGuide country="JP" />

      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-card bg-brand-900 p-8 text-white sm:p-12 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl">Ready to travel with us?</h2>
            <p className="mt-2 text-white/75">Pick a tour, or tell us your dates and we&apos;ll plan the whole trip.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/tours" className="inline-flex items-center gap-2 rounded-full bg-coral-500 px-6 py-3 font-semibold transition hover:bg-coral-600">
              Browse tours <ArrowRight className="size-4" />
            </Link>
            <Link href="/plan-trip" className="rounded-full bg-white/10 px-6 py-3 font-semibold ring-1 ring-white/25 transition hover:bg-white/20">
              Plan my trip
            </Link>
            <WhatsAppButton variant="light" label="Ask us" className="rounded-full! px-6 py-3" />
          </div>
        </div>
      </section>
    </main>
  );
}
