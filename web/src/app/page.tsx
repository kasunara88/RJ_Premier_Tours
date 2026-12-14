import Form from "next/form";
import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarDays, MapPin, MessageCircle, Search, ShieldCheck, Users } from "lucide-react";
import { TourCard } from "@/components/tour-card";
import { MeetYourGuide } from "@/components/meet-your-guide";
import { TrustStrip } from "@/components/trust-strip";
import { getFeaturedTours, getVerifiedTourCount } from "@/lib/tours";

const promises = [
  { icon: BadgeCheck, title: "RJ Verified", text: "Every tour is hand-checked by our local team." },
  { icon: ShieldCheck, title: "No hidden fees", text: "The price you see is the price you pay." },
  { icon: MessageCircle, title: "Real people, 24/7", text: "Chat with a local on WhatsApp anytime." },
];

export default async function Home() {
  const [featured, verifiedTours] = await Promise.all([getFeaturedTours(3), getVerifiedTourCount()]);

  return (
    <main className="flex-1">
      <section className="bg-brand-700 text-white">
        <div className="mx-auto max-w-6xl px-6 pt-24 pb-28">
          <p className="text-gold-500 font-medium tracking-wide uppercase text-sm">Sri Lanka tours &amp; experiences</p>
          <h1 className="font-display mt-3 text-4xl sm:text-6xl leading-tight">
            Tours you can trust,
            <br />
            with a real person by your side.
          </h1>

          <Form
            action="/tours"
            className="mt-10 grid gap-3 rounded-card bg-white p-3 text-ink shadow-xl sm:grid-cols-[1fr_1fr_1fr_auto]"
          >
            <label className="flex items-center gap-2 rounded-lg px-3 py-2 ring-1 ring-brand-100">
              <MapPin className="size-5 text-brand-500" />
              <span className="sr-only">Where to?</span>
              <input name="q" className="w-full outline-none" placeholder="Where to?" />
            </label>
            <label className="flex items-center gap-2 rounded-lg px-3 py-2 ring-1 ring-brand-100">
              <CalendarDays className="size-5 text-brand-500" />
              <span className="sr-only">Date</span>
              <input name="date" type="date" className="w-full outline-none" />
            </label>
            <label className="flex items-center gap-2 rounded-lg px-3 py-2 ring-1 ring-brand-100">
              <Users className="size-5 text-brand-500" />
              <span className="sr-only">Guests</span>
              <input name="guests" type="number" min={1} max={50} defaultValue={2} className="w-full outline-none" />
            </label>
            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-lg bg-coral-500 px-6 py-3 font-semibold text-white hover:bg-coral-600"
            >
              <Search className="size-5" /> Search
            </button>
          </Form>
        </div>
      </section>

      <TrustStrip verifiedTours={verifiedTours} />

      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-16 sm:grid-cols-3">
        {promises.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-card bg-white p-6 shadow-sm">
            <Icon className="size-8 text-palm-600" />
            <h2 className="font-display mt-4 text-xl text-brand-700">{title}</h2>
            <p className="mt-2 text-ink/70">{text}</p>
          </div>
        ))}
      </section>

      {featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl text-brand-700">Traveller favourites</h2>
              <p className="mt-1 text-ink/60">Hand-picked, verified, and loved by our guests.</p>
            </div>
            <Link href="/tours" className="flex shrink-0 items-center gap-1 font-medium text-brand-700 hover:text-brand-500">
              All tours <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((t) => (
              <TourCard key={t.id} tour={t} />
            ))}
          </div>
        </section>
      )}

      <MeetYourGuide />
    </main>
  );
}
