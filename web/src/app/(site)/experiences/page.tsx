import type { Metadata } from "next";
import { experiencePhotos } from "@/config/photos";
import { getExperiences } from "@/lib/places";
import { IndexHeader, PlaceCard, PlaceJsonLd, pickPhoto } from "@/components/places";

export const metadata: Metadata = {
  title: "Experiences in Sri Lanka & Japan",
  description:
    "Culture and heritage, wildlife safaris, adventure and beaches: find the kind of trip that suits you in Sri Lanka or Japan, with the best seasons and private tours.",
  alternates: { canonical: "/experiences" },
};

export default async function ExperiencesPage() {
  const experiences = await getExperiences();
  const crumbs = [{ name: "Home", href: "/" }, { name: "Experiences", href: "/experiences" }];

  return (
    <main className="flex-1 pb-24">
      <PlaceJsonLd
        crumbs={crumbs}
        data={{
          "@type": "ItemList",
          name: "Experiences in Sri Lanka & Japan",
          itemListElement: experiences.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.name, url: `/experiences/${e.slug}` })),
        }}
      />
      <IndexHeader
        eyebrow="Experiences"
        title="Find your kind of adventure"
        text="Leopards at dawn, temples at dusk, or a hammock by the sea. Choose how you like to travel and we'll show you the best of it."
      />
      <div className="mx-auto grid max-w-7xl gap-5 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        {experiences.map((e, i) => (
          <PlaceCard
            key={e.slug}
            index={i}
            tall
            href={`/experiences/${e.slug}`}
            name={e.name}
            tagline={e.tagline}
            tourCount={e.tourCount}
            photo={pickPhoto(e.heroKey, e.name, experiencePhotos[e.slug])}
          />
        ))}
      </div>
    </main>
  );
}
