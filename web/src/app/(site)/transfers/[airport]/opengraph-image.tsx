import { getAirport } from "@/config/transfers";
import { photos } from "@/config/photos";
import { shareCard, shareCardSize, shareCardType } from "@/lib/share-card";

// Link preview for an airport transfer page.
export const alt = "RJ Global Travels airport transfers";
export const size = shareCardSize;
export const contentType = shareCardType;

export default async function Image({ params }: { params: Promise<{ airport: string }> }) {
  const airport = getAirport((await params).airport);
  const from = airport ? Math.min(...airport.routes.map((r) => r.price)) : null;
  return shareCard({
    photo: photos.beach,
    eyebrow: airport ? `${airport.shortName} · ${airport.code}` : "Airport transfers",
    title: "Private airport transfers",
    badge: "Meet & greet",
    facts: [from ? `From $${from} per vehicle` : null, "Flight tracking", "Day and night"].filter((f): f is string => !!f),
  });
}
