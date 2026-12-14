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
    /** Registered company, e.g. { name: "RJ Premier Tours (Pvt) Ltd", regNo: "PV 123456" } */
    company: { name: "RJ Premier Tours (Pvt) Ltd", regNo: "PV 000000" } as { name: string; regNo: string } | null,
    /** Sri Lanka Tourism Development Authority licence number */
    sltdaLicence: "SLTDA/SQA/TA/0000" as string | null,
    /** Real numbers from your public profiles (update them now and then) */
    tripadvisor: { rating: 5.0, count: 0, url: "https://www.tripadvisor.com/" } as ReviewSource | null,
    google: { rating: 5.0, count: 0, url: "https://maps.google.com/" } as ReviewSource | null,
  },

  guide: {
    published: false,
    name: "Your Name",
    role: "Founder & SLTDA-licensed National Tourist Guide",
    /** Photo: a path in /public (e.g. "/team/guide.jpg") or a full R2 URL. null = initials. */
    photo: null as string | null,
    bio: "Write 2–3 sentences about yourself: where you grew up, why you love showing guests Sri Lanka, and what makes a trip with you different.",
    quote: "A short personal promise to your guests, in your own words.",
    yearsExperience: 0,
    guestsHosted: 0, // 0 = hidden
    languages: ["English"],
    credentials: ["SLTDA National Tourist Guide licence", "First-aid certified"],
  },
};

/** Should a section render? Drafts appear only during development. */
export function isVisible(section: { published: boolean }) {
  return section.published || process.env.NODE_ENV !== "production";
}
