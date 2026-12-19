import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CalendarDays, Car, Moon } from "lucide-react";
import { destinationPhotos } from "@/config/photos";
import { getDestination, paragraphs } from "@/lib/places";
import {
  Highlights, IntroWithFacts, PlaceCard, PlaceHero, PlaceJsonLd, PlaceSkeleton, PlaceTours, pickPhoto,
} from "@/components/places";
import { PlanYourTrip } from "@/components/home/sections";
import { getCountry } from "@/config/countries";
import { RememberCountry } from "@/components/country";

export async function generateMetadata({ params }: PageProps<"/destinations/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = await getDestination(slug);
  if (!d) return { title: "Destination not found" };
  const title = `${d.name} tours & travel guide`;
  const description =
    paragraphs(d.description)[0]?.slice(0, 155) ?? `Tours and local tips for ${d.name}, ${getCountry(d.country).name}.`;
  const photo = destinationPhotos[slug];
  return {
    title,
    description,
    alternates: { canonical: `/destinations/${slug}` },
    openGraph: { title, description, type: "website", images: photo ? [{ url: photo.src.src, alt: photo.alt }] : undefined },
  };
}

export default function DestinationPage({ params }: PageProps<"/destinations/[slug]">) {
  return (
    <main className="flex-1">
      <Suspense fallback={<PlaceSkeleton />}>
        <DestinationContent params={params} />
      </Suspense>
    </main>
  );
}

async function DestinationContent({ params }: { params: PageProps<"/destinations/[slug]">["params"] }) {
  const { slug } = await params;
  const d = await getDestination(slug);
  if (!d) notFound();

  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Destinations", href: "/destinations" },
    { name: d.name, href: `/destinations/${d.slug}` },
  ];

  return (
    <>
      <RememberCountry code={d.country} />
      <PlaceJsonLd
        crumbs={crumbs}
        data={{
          "@type": "TouristDestination",
          name: `${d.name}, ${getCountry(d.country).name}`,
          description: paragraphs(d.description)[0],
          containedInPlace: { "@type": "Country", name: getCountry(d.country).name },
        }}
      />
      <PlaceHero
        photo={pickPhoto(d.heroKey, d.name, destinationPhotos[d.slug])}
        crumbs={crumbs}
        eyebrow={d.region ? `${d.region}, ${getCountry(d.country).name}` : getCountry(d.country).name}
        title={d.name}
        tagline={d.tagline}
      />

      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <IntroWithFacts
          paragraphs={paragraphs(d.description)}
          facts={[
            { icon: CalendarDays, label: "Best time to visit", text: d.bestTime },
            { icon: Car, label: "Getting there", text: d.gettingThere },
            { icon: Moon, label: "How long to stay", text: d.idealStay },
          ]}
        />

        <Highlights title={`Don't miss in ${d.name}`} items={d.highlights} />

        <PlaceTours
          title={`Tours in ${d.name}`}
          tours={d.tours}
          placeName={d.name}
          browseHref={`/tours?destination=${d.slug}`}
        />

        {d.nearby.length > 0 && (
          <section aria-labelledby="nearby-heading" className="mt-20">
            <h2 id="nearby-heading" data-reveal className="text-2xl text-brand-900 sm:text-3xl">
              {d.nearby.some((n) => n.region === d.region) ? "Nearby and combine with" : "More places to explore"}
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {d.nearby.map((n, i) => (
                <PlaceCard
                  key={n.slug}
                  index={i}
                  href={`/destinations/${n.slug}`}
                  name={n.name}
                  tagline={n.tagline}
                  eyebrow={n.region}
                  tourCount={n.tourCount}
                  photo={pickPhoto(n.heroKey, n.name, destinationPhotos[n.slug])}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <PlanYourTrip country={d.country} />
    </>
  );
}
