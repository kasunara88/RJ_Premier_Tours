import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { connection } from "next/server";
import { Breadcrumbs } from "@/components/places";
import { TripPlannerForm } from "@/components/trip-planner/trip-planner-form";
import { placesIn, tripPlanner } from "@/config/trip-planner";
import { photos } from "@/config/photos";
import { getSession } from "@/lib/session";
import { countries, DEFAULT_COUNTRY, isCountryCode, todayIn, type CountryCode } from "@/config/countries";
import { formatTripMonth } from "@/lib/trip-summary";

export const metadata: Metadata = {
  title: "Plan my trip: a free tailor-made itinerary for Sri Lanka or Japan",
  description:
    "Tell us your dates, who's travelling and what you love. A local RJ Global Travels planner will send you a free, tailor-made plan and price for Sri Lanka or Japan.",
  alternates: { canonical: "/plan-trip" },
};

export default function PlanTripPage({ searchParams }: PageProps<"/plan-trip">) {
  const photo = photos.tea;
  return (
    <main className="flex-1 bg-sand-50">
      <section className="relative isolate overflow-hidden bg-brand-950 text-white">
        <Image src={photo.src} alt="" fill priority placeholder="blur" sizes="100vw" className="-z-10 object-cover opacity-45" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/90 via-brand-950/60 to-brand-950/30" />
        <div className="mx-auto max-w-6xl px-5 pt-8 pb-32 [text-shadow:0_2px_18px_rgb(4_33_42/0.5)] sm:px-8">
          <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: "Plan my trip", href: "/plan-trip" }]} />
          <p className="mt-10 text-sm font-semibold uppercase tracking-[0.18em] text-gold-300">Tailor-made · free · no obligation</p>
          <h1 className="mt-3 max-w-3xl text-4xl sm:text-6xl">
            Plan your trip <span className="font-serif font-medium italic text-gold-300">with a local</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/85">
            Answer a few quick questions. We&apos;ll design the trip around you and reply within{" "}
            {tripPlanner.replyWithinHours} hours with a plan and a clear price.
          </p>
        </div>
      </section>

      <div className="relative mx-auto -mt-20 max-w-6xl px-4 pb-24 sm:px-8">
        <Suspense fallback={<div className="h-[560px] animate-pulse rounded-card bg-white shadow-sm" />}>
          <Planner searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function Planner({ searchParams }: { searchParams: PageProps<"/plan-trip">["searchParams"] }) {
  await connection(); // months depend on today's date
  const [session, params] = await Promise.all([getSession(), searchParams]);

  // Next 18 months, starting with this one.
  const [y, m] = todayIn(DEFAULT_COUNTRY).split("-").map(Number);
  const months = Array.from({ length: 18 }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 + i, 1));
    const value = d.toISOString().slice(0, 7);
    return { value, label: formatTripMonth(value) };
  });

  // /plan-trip?place=kandy pre-ticks Kandy, ?country=JP pre-selects Japan.
  const asked = [params.place].flat().filter((p): p is string => typeof p === "string");
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  const matches = (c: CountryCode) => placesIn(c).filter((p) => asked.some((a) => norm(a) === norm(p)));
  // The country comes from the link (?country=JP), or from the place.
  const wanted = [params.country].flat()[0];
  const country = isCountryCode(wanted)
    ? wanted
    : (Object.values(countries).find((c) => matches(c.code).length)?.code ?? DEFAULT_COUNTRY);
  const presetPlaces = matches(country);

  return (
    <TripPlannerForm
      // A link to the other country starts a fresh form.
      key={country}
      months={months}
      presetCountry={country}
      presetPlaces={presetPlaces}
      defaults={{ name: session?.user?.name ?? "", email: session?.user?.email ?? "" }}
    />
  );
}
