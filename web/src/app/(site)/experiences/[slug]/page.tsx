import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CalendarDays, Compass, ShieldCheck } from "lucide-react";
import { experiencePhotos } from "@/config/photos";
import { getExperience, paragraphs } from "@/lib/places";
import {
  Highlights, IntroWithFacts, PlaceCard, PlaceHero, PlaceJsonLd, PlaceSkeleton, PlaceTours, pickPhoto,
} from "@/components/places";
import { PlanYourTrip } from "@/components/home/sections";

export async function generateMetadata({ params }: PageProps<"/experiences/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = await getExperience(slug);
  if (!e) return { title: "Experience not found" };
  const title = `${e.name} tours in Sri Lanka`;
  const description =
    paragraphs(e.description)[0]?.slice(0, 155) ?? `${e.name} tours and experiences in Sri Lanka.`;
  const photo = experiencePhotos[slug];
  return {
    title,
    description,
    alternates: { canonical: `/experiences/${slug}` },
    openGraph: { title, description, type: "website", images: photo ? [{ url: photo.src.src, alt: photo.alt }] : undefined },
  };
}

export default function ExperiencePage({ params }: PageProps<"/experiences/[slug]">) {
  return (
    <main className="flex-1">
      <Suspense fallback={<PlaceSkeleton />}>
        <ExperienceContent params={params} />
      </Suspense>
    </main>
  );
}

async function ExperienceContent({ params }: { params: PageProps<"/experiences/[slug]">["params"] }) {
  const { slug } = await params;
  const e = await getExperience(slug);
  if (!e) notFound();

  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Experiences", href: "/experiences" },
    { name: e.name, href: `/experiences/${e.slug}` },
  ];

  return (
    <>
      <PlaceJsonLd
        crumbs={crumbs}
        data={{ "@type": "CollectionPage", name: `${e.name} tours in Sri Lanka`, description: paragraphs(e.description)[0] }}
      />
      <PlaceHero
        photo={pickPhoto(e.heroKey, e.name, experiencePhotos[e.slug])}
        crumbs={crumbs}
        eyebrow="Sri Lanka"
        title={e.name}
        tagline={e.tagline}
      />

      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <IntroWithFacts
          paragraphs={paragraphs(e.description)}
          facts={[
            { icon: CalendarDays, label: "Best time", text: e.bestTime },
            { icon: Compass, label: "Planned by locals", text: "Routes and timing chosen by people who live here, not an algorithm." },
            { icon: ShieldCheck, label: "Book with confidence", text: "Pay nothing now. Confirm on WhatsApp, and cancel free in time." },
          ]}
        />

        <Highlights title="Highlights" items={e.highlights} />

        <PlaceTours
          title={`${e.name} tours`}
          tours={e.tours}
          placeName={e.name}
          browseHref={`/tours?category=${e.slug}`}
        />

        {e.others.length > 0 && (
          <section aria-labelledby="others-heading" className="mt-20">
            <h2 id="others-heading" data-reveal className="text-2xl text-brand-900 sm:text-3xl">More ways to travel</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {e.others.map((o, i) => (
                <PlaceCard
                  key={o.slug}
                  index={i}
                  href={`/experiences/${o.slug}`}
                  name={o.name}
                  tagline={o.tagline}
                  tourCount={o.tourCount}
                  photo={pickPhoto(o.heroKey, o.name, experiencePhotos[o.slug])}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <PlanYourTrip />
    </>
  );
}
