import { getCountry } from "@/config/countries";
import { bookingRules } from "@/config/booking";
import type { BookingResult } from "@/lib/bookings";
import type { BookingStatus, TransferStatus } from "@/generated/prisma/enums";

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

/*
 * WhatsApp messages. WhatsApp can't show logos or colours inside a message, so
 * these use its own formatting (*bold*, _italic_, line breaks) and a few emojis,
 * and end with a link: WhatsApp turns the first link into a preview card with
 * our branded share image (see src/lib/share-card.tsx).
 */

const SIGN_OFF = "— *RJ Global Travels* 🌴";

/** Joins message lines, dropping empty optional ones (null / false / undefined). */
function lines(...rows: (string | null | false | undefined)[]) {
  return rows.filter((r) => r !== null && r !== false && r !== undefined).join("\n");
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
  tourUrl?: string;
}) {
  return lines(
    "Hi RJ Global Travels 👋",
    "I'd like to confirm my booking:",
    "",
    `🎫 *${b.reference}*`,
    `🏞️ *${b.tourTitle}*`,
    `📅 ${b.when}`,
    `👥 ${b.guests}`,
    b.pickupLocation && `📍 Pickup: ${b.pickupLocation}`,
    `💵 Total: *${b.total}*`,
    `🙋 ${b.leadName}`,
    b.tourUrl && "",
    b.tourUrl,
  );
}

type GuestBooking = {
  status: BookingStatus;
  leadName: string;
  reference: string;
  tourTitle: string;
  when: string;
  guests: string;
  total: string;
  pickupLocation?: string | null;
  /** The guest's private booking page link (with its key). */
  bookingLink: string;
};

/**
 * What the team sends a guest from Admin → Bookings. The text depends on the
 * booking's status. Includes the guest's private booking link: it opens their
 * booking without signing in, and from there "Get my dashboard" gives them every trip.
 */
export function guestMessage(b: GuestBooking) {
  const name = firstName(b.leadName);
  const details = [
    `🏞️ *${b.tourTitle}*`,
    `📅 ${b.when}`,
    `👥 ${b.guests} · 💵 ${b.total}`,
    b.pickupLocation ? `📍 Pickup: ${b.pickupLocation}` : null,
    `🎫 Ref: ${b.reference}`,
  ];
  const link = ["📲 *Your booking page* (details, changes, review). Please keep this link private:", b.bookingLink];

  switch (b.status) {
    case "CONFIRMED":
      return lines(
        "✅ *Your booking is confirmed!*",
        "",
        `Hi ${name}, you're all set 🌿`,
        "",
        ...details,
        "",
        ...link,
        "",
        "Questions? Just reply here, we're happy to help. See you soon!",
        SIGN_OFF,
      );
    case "PENDING":
      return lines(
        "🙏 *Thank you for your booking request!*",
        "",
        `Hi ${name}, we've got it and we're checking the details now. We'll confirm here shortly.`,
        "",
        ...details,
        "",
        ...link,
        "",
        SIGN_OFF,
      );
    default:
      return lines(
        `Hi ${name} 👋`,
        `This is RJ Global Travels about your booking *${b.reference}* (${b.tourTitle}).`,
        "",
        ...link,
        "",
        SIGN_OFF,
      );
  }
}

/** WhatsApp message asking a guest to review a finished tour. */
export function reviewRequestMessage(leadName: string, tourTitle: string, link: string) {
  return lines(
    `Hi ${firstName(leadName)} 🌿`,
    `Thank you for joining *${tourTitle}* with us!`,
    "",
    "⭐ *How did it go?* Your review takes one minute and helps other travellers choose with confidence.",
    "",
    "👉 Leave your review here:",
    link,
    "",
    SIGN_OFF,
  );
}

/** What the team sends a guest from Admin → Airport transfers. */
export function transferGuestMessage(t: {
  status: TransferStatus;
  leadName: string;
  reference: string;
  route: string;
  when: string;
  arriving: boolean;
  flight?: string | null;
  passengers: number;
  vehicle: string;
  price: string;
  address?: string | null;
}) {
  const name = firstName(t.leadName);
  const details = [
    `🚘 *${t.route}*`,
    `${t.arriving ? "🛬 Landing" : "🕐 Pickup"}: ${t.when}${t.flight ? ` · flight ${t.flight}` : ""}`,
    `👥 ${t.passengers} passenger${t.passengers === 1 ? "" : "s"} · ${t.vehicle}`,
    t.address ? `📍 ${t.arriving ? "Drop-off" : "Pickup"}: ${t.address}` : null,
    `💵 ${t.price} per vehicle`,
    `🎫 Ref: ${t.reference}`,
  ];
  const intro =
    t.status === "CONFIRMED"
      ? ["✅ *Your airport transfer is confirmed!*", "", `Hi ${name}, your driver will be ready for you 🌿`]
      : t.status === "NEW"
        ? ["🙏 *Thank you for your transfer request!*", "", `Hi ${name}, we're arranging your driver now and will confirm here shortly.`]
        : [`Hi ${name} 👋`, `This is RJ Global Travels about your transfer *${t.reference}*.`];
  return lines(
    ...intro,
    "",
    ...details,
    "",
    t.arriving && t.status === "CONFIRMED" ? "Your driver will wait at arrivals with a name board. If your flight is late, don't worry: we track it." : null,
    t.arriving && t.status === "CONFIRMED" ? "" : null,
    "Questions? Just reply here.",
    SIGN_OFF,
  );
}

/** What the team sends a guest from Admin → Trip requests. */
export function tripGuestMessage(leadName: string, reference: string, country: string) {
  return lines(
    `Hi ${firstName(leadName)} 👋`,
    `Thank you for your trip request *${reference}*! 🌴`,
    "",
    `We're putting together your ${getCountry(country).name} itinerary now. Is there anything else we should know (must-see places, special occasions, food needs)?`,
    "",
    SIGN_OFF,
  );
}

/** "sarah jane" → "Sarah". */
function firstName(fullName: string) {
  const first = fullName.trim().split(/\s+/)[0] ?? "";
  return first ? first[0].toUpperCase() + first.slice(1) : "there";
}
