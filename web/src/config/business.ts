/**
 * ─────────────────────────────────────────────────────────────────────
 *  YOUR BUSINESS DETAILS — edit this file.
 * ─────────────────────────────────────────────────────────────────────
 *  Everything here is shown publicly on the home page, so only enter
 *  facts you can prove (licence numbers, real review counts, etc).
 *
 *  Safety switch: while a section has `published: false` it is shown
 *  ONLY in development (with a "Draft" label) and is hidden on the
 *  live site. Set `published: true` once its details are real.
 *  Any item left as `null` is simply not shown.
 */

export type ReviewSource = {
  rating: number; // out of 5, e.g. 4.9
  count: number;
  url: string; // link to your public profile, so visitors can check
};

export const business = {
  trust: {
    published: false,
    /** Registered company, e.g. { name: "RJ Global Travels (Pvt) Ltd", regNo: "PV 123456" } */
    // Hidden until the company is registered. Then: { name: "RJ Global Travels (Pvt) Ltd", regNo: "PV 123456" }
    company: null as { name: string; regNo: string } | null,
    /** Sri Lanka Tourism Development Authority licence number */
    // Hidden until the licence is issued. Then e.g. "SLTDA/SQA/TA/1234"
    sltdaLicence: null as string | null,
    /** Real numbers from your public profiles (update them now and then) */
    tripadvisor: { rating: 5.0, count: 0, url: "https://www.tripadvisor.com/" } as ReviewSource | null,
    google: { rating: 5.0, count: 0, url: "https://maps.google.com/" } as ReviewSource | null,
  },

  guide: {
    published: false,
    name: "Your Name",
    // Add "SLTDA-licensed National Tourist Guide" only once you hold the licence.
    role: "Founder & local tour guide",
    /** Photo: a path in /public (e.g. "/team/guide.jpg") or a full R2 URL. null = initials. */
    photo: null as string | null,
    bio: "Write 2–3 sentences about yourself: where you grew up, why you love showing guests Sri Lanka, and what makes a trip with you different.",
    quote: "A short personal promise to your guests, in your own words.",
    yearsExperience: 0,
    guestsHosted: 0, // 0 = hidden
    languages: ["English"],
    // Add "SLTDA National Tourist Guide licence" here once you hold it.
    credentials: ["First-aid certified"],
  },

  /** Your brother's details, shown on /japan. Same rules as above. */
  guideJapan: {
    published: false,
    name: "Guide in Japan",
    role: "Tours in Japan",
    photo: null as string | null,
    bio: "Write 2–3 sentences: how long you've lived in Japan, what you love showing guests, and what a day with you is like.",
    quote: "A short personal promise to your guests, in your own words.",
    yearsExperience: 0,
    guestsHosted: 0, // 0 = hidden
    languages: ["English"],
    credentials: [] as string[],
  },

  /** About page story. Write it in your own voice; 2–4 short paragraphs. */
  about: {
    published: false,
    foundedYear: null as number | null, // e.g. 2018 — shown as "Since 2018"
    story: [
      "How RJ Global Travels started: who you are, where you grew up, and the moment you decided to show travellers Sri Lanka your way.",
      "What you do differently: the drivers and guides you work with, how you check every tour, and the kind of trip you love planning.",
    ],
  },

  /** Contact details for the footer and Contact page. WhatsApp comes from NEXT_PUBLIC_WHATSAPP_NUMBER. */
  contact: {
    published: false,
    email: "hello@example.com" as string | null,
    /** Shown as written, e.g. "+94 70 246 5677". null = hidden. */
    phone: null as string | null,
    address: ["Office address line 1", "City 00000", "Sri Lanka"] as string[] | null,
    /** Google Maps link to your office. */
    mapUrl: null as string | null,
    hours: "Every day, 7:00 am – 10:00 pm (Sri Lanka time)",
    /** How fast you usually reply on WhatsApp during those hours. */
    replyWithin: "1 hour",
    social: {
      instagram: null as string | null,
      facebook: null as string | null,
      tiktok: null as string | null,
      youtube: null as string | null,
    },
  },

  /**
   * Privacy, Terms and Cancellation pages. These are starting drafts written
   * for how this site works today: have them checked (ideally by a lawyer)
   * before setting published: true. Until then they 404 on the live site.
   */
  policies: {
    published: false,
    lastUpdated: "15 December 2026",
    /** How guests pay once a booking is confirmed on WhatsApp. */
    payment:
      "Once we confirm your booking on WhatsApp, we'll tell you how to pay: by bank transfer, by card through a secure payment link, or in cash on the day.",
    /** What happens when a guest cancels after the free-cancellation window, or doesn't show up. */
    lateCancellation:
      "If you cancel after the free-cancellation time, or don't arrive for the tour, we may charge up to the full tour price, because we have already paid drivers, guides and tickets for you.",
    /** How and when refunds are paid. */
    refunds:
      "Refunds go back to the way you paid, within 7 working days of us agreeing the cancellation. Your bank may take a few more days to show it.",
  },
};

/** "within 1 hour" once contact details are confirmed, otherwise a promise we can always keep. */
export function replyPromise() {
  return isVisible(business.contact) ? `within ${business.contact.replyWithin}` : "quickly";
}

/** Should a section render? Drafts appear only during development. */
export function isVisible(section: { published: boolean }) {
  return section.published || process.env.NODE_ENV !== "production";
}
