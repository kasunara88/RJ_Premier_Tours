import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { connection } from "next/server";
import { Breadcrumbs } from "@/components/places";
import { TripPlannerForm } from "@/components/trip-planner/trip-planner-form";
import { allTripPlaces, tripPlanner } from "@/config/trip-planner";
import { photos } from "@/config/photos";
import { getSession } from "@/lib/session";
import { todayInColombo } from "@/lib/trip-requests";
import { formatTripMonth } from "@/lib/trip-summary";

export const metadata: Metadata = {
  title: "Plan my trip: a free tailor-made Sri Lanka itinerary",
  description:
    "Tell us your dates, who's travelling and what you love. A local RJ Global Travels planner will send you a free, tailor-made Sri Lanka itinerary and price.",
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
            Plan your Sri Lanka trip <span className="font-serif font-medium italic text-gold-300">with a local</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/85">
            Answer a few quick questions. We&apos;ll design a route, stays and a driver-guide around you, and reply within{" "}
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

  // Next 18 months, starting with this one (Sri Lanka time).
  const [y, m] = todayInColombo().split("-").map(Number);
  const months = Array.from({ length: 18 }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 + i, 1));
    const value = d.toISOString().slice(0, 7);
    return { value, label: formatTripMonth(value) };
  });

  // /plan-trip?place=kandy pre-ticks Kandy.
  const asked = [params.place].flat().filter((p): p is string => typeof p === "string");
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  const presetPlaces = allTripPlaces.filter((p) => asked.some((a) => norm(a) === norm(p)));

  return (
    <TripPlannerForm
      months={months}
      presetPlaces={presetPlaces}
      defaults={{ name: session?.user?.name ?? "", email: session?.user?.email ?? "" }}
    />
  );
}
