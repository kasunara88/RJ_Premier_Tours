import { getTour } from "@/lib/tours";
import { formatDuration, formatPrice, isOnRequest } from "@/lib/format";
import { photos, tourPhotos } from "@/config/photos";
import { shareCard, shareCardSize, shareCardType } from "@/lib/share-card";

// Link preview for a tour (WhatsApp, Facebook…): tour photo, title, duration and price.
export const alt = "RJ Global Travels";
export const size = shareCardSize;
export const contentType = shareCardType;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tour = await getTour(slug);
  if (!tour) {
    return shareCard({ photo: photos.galle, eyebrow: "Sri Lanka & Japan", title: "Tours with real local support" });
  }
  const isPrivate = tour.groupPrices.length > 0;
  const from = isPrivate ? Math.min(...tour.groupPrices) : tour.basePrice;
  return shareCard({
    photo: tourPhotos[slug] ?? photos.galle,
    eyebrow: tour.destination?.name ?? "Sri Lanka",
    title: tour.title,
    badge: isPrivate ? "Private tour" : undefined,
    facts: [
      formatDuration(tour.durationMinutes),
      isOnRequest(tour) ? "Price on request" : `From ${formatPrice(from, tour.currency)}${isPrivate ? " / group" : " / person"}`,
      isPrivate ? `Up to ${tour.maxGroupSize} guests` : null,
    ].filter((f): f is string => !!f),
  });
}
