import { photos } from "@/config/photos";
import { shareCard, shareCardSize, shareCardType } from "@/lib/share-card";

// Link preview for a guest's private booking page. Deliberately shows NO booking
// details: this image has no access key, so anyone could open it by reference.
export const alt = "Your RJ Global Travels booking";
export const size = shareCardSize;
export const contentType = shareCardType;

export default async function Image() {
  return shareCard({
    photo: photos.ella,
    eyebrow: "Your trip",
    title: "Your booking with RJ Global Travels",
    badge: "Booking",
    facts: ["Details & pickup", "Changes", "Leave a review"],
    footer: "Tap to open your booking · Keep this link private",
  });
}
