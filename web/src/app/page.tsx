import { TourCard } from "@/components/tour-card";
import { MeetYourGuide } from "@/components/meet-your-guide";
import { TrustStrip } from "@/components/trust-strip";
import { Hero } from "@/components/home/hero";
import { Destinations, Experiences, PlanYourTrip, SectionHeading, WhyUs } from "@/components/home/sections";
import { getFeaturedTours, getFilterOptions, getVerifiedTourCount } from "@/lib/tours";

export default async function Home() {
  const [featured, verifiedTours, { destinations, categories }] = await Promise.all([
    getFeaturedTours(3),
    getVerifiedTourCount(),
    getFilterOptions(),
  ]);

  return (
    <main className="flex-1">
      <Hero />
      <TrustStrip verifiedTours={verifiedTours} />

      <Destinations destinations={destinations} />

      {featured.length > 0 && (
        <section aria-labelledby="favourites-heading" className="bg-white py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <SectionHeading
              id="favourites-heading"
              eyebrow="Traveller favourites"
              title="Tours our guests love"
              text="Hand-picked, verified, and planned by people who live here."
              action={{ href: "/tours", label: "See all tours" }}
            />
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((t, i) => (
                <div key={t.id} data-reveal style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties} className="flex [&>a]:flex-1">
                  <TourCard tour={t} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <Experiences categories={categories} />
      <WhyUs />
      <MeetYourGuide />
      <PlanYourTrip />
    </main>
  );
}
