import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { countries, type Country, type CountryCode } from "@/config/countries";
import { countryPages } from "@/config/country-pages";
import { RememberCountry } from "@/components/country";
import { MeetYourGuide } from "@/components/meet-your-guide";
import { TrustStrip } from "@/components/trust-strip";
import { Hero } from "@/components/home/hero";
import { Destinations, Experiences, PlanYourTrip, WhyUs } from "@/components/home/sections";
import { TourRow } from "@/components/home/tour-row";
import { getFeaturedTours, getFilterOptions, getVerifiedTourCount } from "@/lib/tours";

/** Title, description and share picture for /sri-lanka and /japan. */
export function countryMetadata(code: CountryCode): Metadata {
  const { metaTitle: title, metaDescription: description, heroPhoto } = countryPages[code];
  return {
    title,
    description,
    alternates: { canonical: `/${countries[code].slug}` },
    openGraph: { title, description, type: "website", images: [{ url: heroPhoto.src.src, alt: heroPhoto.alt }] },
  };
}

/** A country's own home page: everything on it belongs to that country. */
export async function CountryHome({ code }: { code: CountryCode }) {
  const country = countries[code];
  const page = countryPages[code];
  const [tours, verifiedTours, { destinations, categoriesByCountry }] = await Promise.all([
    getFeaturedTours(3, code),
    getVerifiedTourCount(),
    getFilterOptions(),
  ]);
  const categories = categoriesByCountry[code] ?? [];

  return (
    <main className="flex-1">
      <RememberCountry code={code} />
      <Hero code={code} />
      {/* The licence and review numbers belong to the Sri Lanka business. */}
      {code === "LK" && <TrustStrip verifiedTours={verifiedTours} />}
      <Destinations
        destinations={destinations.filter((d) => d.country === code)}
        title={page.placesTitle}
        text={page.placesText}
        href={`/destinations#country-${code}`}
      />
      <TourRow
        eyebrow={country.name}
        title={page.toursTitle}
        text={page.toursText}
        href={`/tours?country=${code}`}
        label={`See all ${country.name} tours`}
        tours={tours}
        more={tours.length < 3 && <TailorMadeCard country={country} wide={tours.length === 1} />}
      />
      {/* One kind of trip is not a choice: wait until there are more. */}
      {categories.length > 1 && <Experiences categories={categories} />}
      <WhyUs photo={page.whyPhoto} />
      <MeetYourGuide country={code} />
      <PlanYourTrip country={code} />
    </main>
  );
}

/** Beside one or two tours: an invitation to plan something else in that country. */
function TailorMadeCard({ country, wide }: { country: Country; wide: boolean }) {
  return (
    <Link
      href={`/plan-trip?country=${country.code}`}
      data-reveal
      className={`group relative isolate flex min-h-72 flex-col justify-end overflow-hidden rounded-card bg-brand-900 p-7 text-white sm:p-9 ${wide ? "lg:col-span-2" : ""}`}
    >
      <Image src={countryPages[country.code].heroPhoto.src} alt="" fill placeholder="blur" sizes="(min-width: 1024px) 66vw, 100vw"
        className="-z-10 object-cover object-[60%_55%] transition duration-700 group-hover:scale-105" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950/90 via-brand-950/40 to-transparent" />
      <h3 className="text-2xl sm:text-3xl">Somewhere else in {country.name}?</h3>
      <p className="mt-2 max-w-md text-white/85">Tell us where you&apos;d like to go and when. We&apos;ll plan a private trip and send you a price, for free.</p>
      <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold text-brand-900 transition group-hover:bg-coral-500 group-hover:text-white">
        Plan my {country.name} trip <ArrowRight className="size-4 transition group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
