import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeDollarSign, Clock3, Hotel, MapPinned, PlaneLanding, Radar, Snowflake } from "lucide-react";
import { airports, formatDuration } from "@/config/transfers";
import { photos } from "@/config/photos";
import { PageHero } from "@/components/info-page";
import { Money } from "@/components/currency";

export const metadata: Metadata = {
  title: "Airport transfers",
  description:
    "Private transfers from Mattala (HRI) and Katunayake (CMB) airports to Hambantota, Yala, Ella, Mirissa, Galle and more. Fixed prices per vehicle, meet and greet, flight tracking.",
  alternates: { canonical: "/transfers" },
};

const promises = [
  { icon: PlaneLanding, title: "Meet & greet", text: "Your driver waits at arrivals with your name on a board." },
  { icon: Radar, title: "Flight tracking", text: "Delayed flight? We adjust the pickup at no extra cost." },
  { icon: BadgeDollarSign, title: "Fixed price per vehicle", text: "Not per person. Fuel, tolls and parking included." },
  { icon: Snowflake, title: "Air-conditioned cars", text: "A car for up to 3 passengers, a van for bigger groups." },
  { icon: Clock3, title: "Day and night", text: "Late-night landings and early flights are no problem." },
  { icon: MapPinned, title: "Stops on the way", text: "Ask for a stop at a beach, viewpoint or Galle Fort." },
];

export default function TransfersPage() {
  return (
    <main className="flex-1 bg-sand-50">
      <PageHero
        photo={photos.beach}
        crumb="Airport transfers"
        href="/transfers"
        eyebrow="Private transfers"
        title="Land, relax,"
        accent="we'll drive."
        intro="Private, door-to-door transfers from both international airports to your hotel anywhere in the south and beyond. One fixed price per vehicle, agreed before you fly."
      />

      <div className="mx-auto -mt-16 max-w-6xl px-5 pb-20 sm:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          {airports.map((a, i) => {
            const from = Math.min(...a.routes.map((r) => r.price));
            const nearest = a.routes.reduce((x, r) => (r.minutes < x.minutes ? r : x));
            return (
              <Link key={a.slug} href={`/transfers/${a.slug}`} style={{ animationDelay: `${i * 90}ms` }}
                className="group relative flex flex-col overflow-hidden rounded-card bg-white p-6 shadow-lg shadow-brand-900/5 ring-1 ring-brand-100/60 transition hover:-translate-y-1 hover:shadow-xl motion-safe:animate-[step-in_0.5s_cubic-bezier(0.22,1,0.36,1)_both] sm:p-8">
                <span aria-hidden className="absolute -top-6 -right-2 font-mono text-[7rem] leading-none font-bold text-brand-50 transition group-hover:text-gold-300/30">{a.code}</span>
                <p className="relative text-sm font-semibold uppercase tracking-[0.18em] text-gold-700">{a.code} · {a.routes.length} fixed routes</p>
                <h2 className="relative mt-2 text-2xl font-bold text-brand-900">{a.shortName}</h2>
                <p className="relative mt-2 text-ink/65">{a.intro}</p>
                <p className="relative mt-4 text-sm text-ink/55">e.g. to {nearest.to} in {formatDuration(nearest.minutes)}</p>
                <div className="relative mt-auto flex items-end justify-between pt-6">
                  <p className="leading-tight">
                    <span className="block text-xs text-ink/50">from</span>
                    <span className="text-2xl font-bold text-brand-900"><Money amount={from} /></span>
                    <span className="text-xs text-ink/50"> / vehicle</span>
                  </p>
                  <span className="flex items-center gap-1.5 rounded-full bg-coral-500 px-5 py-2.5 text-sm font-semibold text-white transition group-hover:bg-coral-600">
                    Prices & booking <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <h2 className="mt-16 text-2xl font-bold text-brand-900">Every transfer includes</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {promises.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 rounded-card bg-white p-5 shadow-sm ring-1 ring-ink/5">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700"><Icon className="size-5" /></span>
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="text-sm text-ink/60">{text}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col items-start gap-4 rounded-card bg-brand-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/10"><Hotel className="size-6 text-gold-300" /></span>
          <div className="flex-1">
            <p className="text-lg font-semibold">Staying in Hambantota?</p>
            <p className="text-white/70">Our Yala, Udawalawe and Ella tours include free pickup from your hotel or the port, and can start straight from Mattala Airport.</p>
          </div>
          <Link href="/tours?destination=yala" className="rounded-full bg-white px-5 py-2.5 font-semibold text-brand-900 transition hover:bg-gold-300">See the tours</Link>
        </div>
      </div>
    </main>
  );
}
