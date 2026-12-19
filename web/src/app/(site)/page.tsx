import type { Metadata } from "next";
import { CountryChooser } from "@/components/home/country-chooser";
import { PlanYourTrip, WhyUs } from "@/components/home/sections";
import { TourRow } from "@/components/home/tour-row";
import { getFeaturedTours, getFilterOptions } from "@/lib/tours";

export const metadata: Metadata = {
  title: { absolute: "RJ Global Travels: private tours in Sri Lanka & Japan" },
  description:
    "Private tours in Sri Lanka and Japan with clear plans, pay nothing to reserve, and a real local person on WhatsApp in each country.",
  alternates: { canonical: "/" },
};

/** Choose a country first; each one has its own home page (/sri-lanka, /japan). */
export default async function Home() {
  const [sriLanka, japan, { tourCounts }] = await Promise.all([
    getFeaturedTours(3, "LK"),
    getFeaturedTours(1, "JP"),
    getFilterOptions(),
  ]);
  const tours = [...sriLanka.slice(0, 3 - japan.length), ...japan];

  return (
    <main className="flex-1">
      <CountryChooser tourCounts={tourCounts} />
      <TourRow
        eyebrow="A taste of both"
        title="Start with one good day"
        text="Private day tours, planned by the people who run them."
        href="/tours"
        label="See all tours"
        tours={tours}
      />
      <WhyUs />
      <PlanYourTrip />
    </main>
  );
}
