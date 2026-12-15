import { bookingRules } from "@/config/booking";
import type { BookingResult } from "@/lib/bookings";

/** What to tell the traveller when a booking request can't be made. */
export function bookingFailureMessage(result: Extract<BookingResult, { ok: false }>) {
  switch (result.reason) {
    case "sold_out":
      return result.spotsLeft
        ? `Someone just booked before you: only ${result.spotsLeft} spot${result.spotsLeft === 1 ? "" : "s"} left now. Please reduce your group or pick another date.`
        : "Someone just booked the last seats on this departure. Please pick another date.";
    case "unavailable":
      return "Sorry, this departure is no longer available. Please choose another date.";
    case "too_many_guests":
      return "That group is larger than this tour allows. Message us on WhatsApp for a private tour.";
    case "too_many_pending":
      return `You already have ${bookingRules.maxPendingPerEmail} booking requests waiting for confirmation. Please confirm those on WhatsApp first.`;
  }
}

export function describeGuests(adults: number, children: number) {
  return `${adults} adult${adults > 1 ? "s" : ""}${children ? `, ${children} child${children > 1 ? "ren" : ""}` : ""}`;
}

/** The prefilled WhatsApp message a traveller sends to confirm a booking. */
export function bookingWhatsAppMessage(b: {
  reference: string;
  tourTitle: string;
  when: string;
  guests: string;
  total: string;
  leadName: string;
  pickupLocation?: string | null;
}) {
  return (
    `Hi RJ Premier Tours! Please confirm my booking ${b.reference}: ` +
    `"${b.tourTitle}", ${b.when}, ${b.guests}. Total ${b.total}. Name: ${b.leadName}.` +
    (b.pickupLocation ? ` Pickup: ${b.pickupLocation}.` : "")
  );
}

/** WhatsApp message asking a guest to review a finished tour. */
export function reviewRequestMessage(leadName: string, tourTitle: string, link: string) {
  return `Hi ${firstName(leadName)}! Thank you for joining "${tourTitle}" with RJ Premier Tours. We'd love to hear how it went: it takes one minute and helps other travellers. ${link}`;
}

/**
 * Opening line when the team messages a guest from Admin → Bookings. Includes the
 * guest's private booking link: it opens their booking without signing in, and
 * from there "Get my dashboard" gives them every trip in one place.
 */
export function guestMessage(leadName: string, reference: string, bookingLink: string) {
  return `Hi ${firstName(leadName)}, this is RJ Premier Tours about your booking ${reference}. Your booking details are here (please keep this link private): ${bookingLink}`;
}

/** "sarah jane" → "Sarah". */
function firstName(fullName: string) {
  const first = fullName.trim().split(/\s+/)[0] ?? "";
  return first ? first[0].toUpperCase() + first.slice(1) : "there";
}
