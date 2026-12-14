import type { Metadata } from "next";
import { destinationPhotos } from "@/config/photos";
import { getDestinations } from "@/lib/places";
import { IndexHeader, PlaceCard, PlaceJsonLd, pickPhoto } from "@/components/places";

export const metadata: Metadata = {
  title: "Destinations in Sri Lanka",
  description:
    "Where to go in Sri Lanka: Sigiriya, Kandy, Ella, Galle and more. Local tips, the best time to visit, and hand-checked tours for each place.",
  alternates: { canonical: "/destinations" },
};

export default async function DestinationsPage() {
  const destinations = await getDestinations();
  const crumbs = [{ name: "Home", href: "/" }, { name: "Destinations", href: "/destinations" }];

  return (
    <main className="flex-1 pb-24">
      <PlaceJsonLd
        crumbs={crumbs}
        data={{
          "@type": "ItemList",
          name: "Destinations in Sri Lanka",
          itemListElement: destinations.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.name, url: `/destinations/${d.slug}` })),
        }}
      />
      <IndexHeader
        eyebrow="Destinations"
        title="Where to go in Sri Lanka"
        text="Ancient cities, misty tea country and a golden coast, all within a few hours of each other. Pick a place to see our local tips and tours."
      />
      <div className={`mx-auto grid max-w-7xl gap-5 px-5 sm:grid-cols-2 sm:px-8 ${destinations.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {destinations.map((d, i) => (
          <PlaceCard
            key={d.slug}
            index={i}
            tall
            href={`/destinations/${d.slug}`}
            name={d.name}
            tagline={d.tagline}
            eyebrow={d.region}
            tourCount={d.tourCount}
            photo={pickPhoto(d.heroKey, d.name, destinationPhotos[d.slug])}
          />
        ))}
      </div>
    </main>
  );
}
