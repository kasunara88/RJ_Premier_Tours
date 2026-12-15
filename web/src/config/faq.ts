/**
 * Questions on the FAQ page. Plain text answers (they also go to Google as
 * FAQ structured data). `link` adds a "read more" link under the answer.
 * Edit freely: keep every answer true for how you actually work.
 */
import { business } from "@/config/business";
import { bookingRules } from "@/config/booking";

export type Faq = { q: string; a: string; link?: { href: string; label: string } };
export type FaqGroup = { id: string; title: string; items: Faq[] };

const { policies } = business;

export const faqGroups: FaqGroup[] = [
  {
    id: "booking",
    title: "Booking & payment",
    items: [
      {
        q: "How do I book a tour?",
        a: `Open a tour, press "Check availability", pick a date, time and number of guests, then add your name, email and WhatsApp number. We hold your seats for up to ${bookingRules.holdHours} hours while we confirm everything with you on WhatsApp.`,
        link: { href: "/tours", label: "Browse tours" },
      },
      {
        q: "Do I have to pay when I book?",
        a: `No. Reserving is free and needs no card. ${policies.payment}`,
      },
      {
        q: "Do I need an account?",
        a: "No, you can book as a guest. If you sign in (with Google or an email link, no password), all your bookings are kept in one place.",
      },
      {
        q: "Is the price per person? Are there extra fees?",
        a: "Prices are per adult in US dollars. Children may have a lower price, shown when you book. Optional extras are clearly priced, and we add no booking fees. Each tour lists exactly what's included and what isn't.",
      },
      {
        q: "How do I know my booking is confirmed?",
        a: "You'll get a booking reference straight away, then a member of our team confirms the details with you on WhatsApp. Your booking page always shows the current status.",
        link: { href: "/account", label: "My bookings" },
      },
    ],
  },
  {
    id: "changes",
    title: "Cancellations & changes",
    items: [
      {
        q: "Can I cancel for free?",
        a: "Yes, up to the free-cancellation time shown on each tour (usually 24 hours before it starts). Your booking page shows the exact date and time in Sri Lanka time.",
        link: { href: "/cancellation-policy", label: "Cancellation policy" },
      },
      {
        q: "What if I cancel late or miss the tour?",
        a: policies.lateCancellation,
      },
      {
        q: "Can I change the date or time?",
        a: "Usually, yes. Message us on WhatsApp with your booking reference and we'll move you to another departure if there are seats.",
      },
      {
        q: "What happens if the weather is bad?",
        a: "If we decide a tour isn't safe or worth doing, we'll offer you another date or a full refund. Light rain is common in Sri Lanka, so most tours still run with a good raincoat.",
      },
    ],
  },
  {
    id: "on-the-day",
    title: "On the tour",
    items: [
      {
        q: "Do you pick us up from our hotel?",
        a: "Each tour shows its meeting point or pickup. Tell us your hotel when we confirm on WhatsApp and we'll agree a pickup time with you.",
      },
      {
        q: "Can you pick us up from the airport?",
        a: "Yes. We can arrange airport pickups and drivers anywhere on the island. Ask on WhatsApp, or add it when you plan a trip with us.",
        link: { href: "/plan-trip", label: "Plan my trip" },
      },
      {
        q: "What should I wear to temples?",
        a: "Cover your shoulders and knees, and take off shoes and hats before you enter. Light, loose clothes are best in the heat. Never pose for photos with your back to a Buddha statue.",
      },
      {
        q: "Are children welcome?",
        a: "Yes, on most tours. Tell us your children's ages when we confirm, and ask us if you're not sure a tour suits them.",
      },
      {
        q: "Should I tip my guide and driver?",
        a: "Tips aren't included or expected, but they're appreciated in Sri Lanka if you enjoyed the day. Give whatever feels right.",
      },
    ],
  },
  {
    id: "sri-lanka",
    title: "Travelling in Sri Lanka",
    items: [
      {
        q: "Do I need a visa?",
        a: "Most visitors need an Electronic Travel Authorisation (ETA) before they arrive, but the rules depend on your passport and change from time to time. Check the official Sri Lanka ETA website before you travel.",
        link: { href: "https://eta.gov.lk", label: "eta.gov.lk" },
      },
      {
        q: "When is the best time to visit?",
        a: "Sri Lanka has two monsoons, so somewhere is always sunny. December to March is best for the west and south coasts and the hill country; April to September suits the east coast and the Cultural Triangle.",
      },
      {
        q: "Should I bring cash?",
        a: "Yes, some. Hotels and bigger shops take cards, but tuk-tuks, small shops and temple donations are cash, in Sri Lankan rupees (LKR). ATMs are easy to find in towns.",
      },
    ],
  },
];
