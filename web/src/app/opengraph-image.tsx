import { photos } from "@/config/photos";
import { shareCard, shareCardSize, shareCardType } from "@/lib/share-card";

// Default link preview for every page that has no image of its own.
export const alt = "RJ Global Travels: private tours in Sri Lanka and Japan";
export const size = shareCardSize;
export const contentType = shareCardType;

export default async function Image() {
  return shareCard({
    photo: photos.leopard,
    eyebrow: "Sri Lanka & Japan",
    title: "Private tours, real local support",
    facts: ["Safaris", "Day tours", "Airport transfers", "Tailor-made trips"],
  });
}
