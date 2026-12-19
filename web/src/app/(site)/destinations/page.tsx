import type { Metadata } from "next";
import { destinationPhotos } from "@/config/photos";
import { DEFAULT_COUNTRY, getCountry, joinCountryNames } from "@/config/countries";
import { getDestinations } from "@/lib/places";
import { IndexHeader, PlaceCard, PlaceJsonLd, pickPhoto } from "@/components/places";

type Destinations = Awaited<ReturnType<typeof getDestinations>>;

/** Countries that have places, home country first. */
function countriesOf(destinations: Destinations) {
  return [...new Set(destinations.map((d) => d.country))].sort((a, b) =>
    a === DEFAULT_COUNTRY ? -1 : b === DEFAULT_COUNTRY ? 1 : a.localeCompare(b),
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const codes = countriesOf(await getDestinations());
  const where = joinCountryNames(codes);
  return {
    title: `Destinations in ${where}`,
    description:
      codes.length > 1
        ? `Where to go in ${where}. Local tips, the best time to visit, and hand-checked tours for each place.`
        : "Where to go in Sri Lanka: Yala, Udawalawe, Ella, Galle and more. Local tips, the best time to visit, and hand-checked tours for each place.",
    alternates: { canonical: "/destinations" },
  };
}

export default async function DestinationsPage() {
  const destinations = await getDestinations();
  const codes = countriesOf(destinations);
  const where = joinCountryNames(codes);
  const crumbs = [{ name: "Home", href: "/" }, { name: "Destinations", href: "/destinations" }];

  return (
    <main className="flex-1 pb-24">
      <PlaceJsonLd
        crumbs={crumbs}
        data={{
          "@type": "ItemList",
          name: `Destinations in ${where}`,
          itemListElement: destinations.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.name, url: `/destinations/${d.slug}` })),
        }}
      />
      <IndexHeader
        eyebrow="Destinations"
        title={`Where to go in ${where}`}
        text={
          codes.length > 1
            ? "Two countries, with a local team in each. Pick a place to see our local tips and tours."
            : "Ancient cities, misty tea country and a golden coast, all within a few hours of each other. Pick a place to see our local tips and tours."
        }
      />
      {codes.length > 1 ? (
        <div className="space-y-14">
          {codes.map((code) => {
            const country = getCountry(code);
            const places = destinations.filter((d) => d.country === code);
            return (
              <section key={code} id={`country-${code}`} aria-labelledby={`country-${code}-heading`} className="scroll-mt-28">
                <h2 id={`country-${code}-heading`} className="mx-auto mb-5 flex max-w-7xl items-center gap-3 px-5 text-2xl font-bold text-brand-900 sm:px-8">
                  <span aria-hidden>{country.flag}</span> {country.name}
                  <span className="text-sm font-medium text-ink/45">{places.length} {places.length === 1 ? "place" : "places"}</span>
                </h2>
                <PlaceGrid places={places} />
              </section>
            );
          })}
        </div>
      ) : (
        <PlaceGrid places={destinations} />
      )}
    </main>
  );
}

function PlaceGrid({ places }: { places: Destinations }) {
  return (
    <div className={`mx-auto grid max-w-7xl gap-5 px-5 sm:grid-cols-2 sm:px-8 ${places.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {places.map((d, i) => (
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
  );
}
