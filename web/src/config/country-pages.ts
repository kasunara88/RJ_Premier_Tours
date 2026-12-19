import type { CountryCode } from "@/config/countries";
import { japanArt, japanPhotos, photos, type Photo } from "@/config/photos";

/**
 * ─────────────────────────────────────────────────────────────────────
 *  WORDS AND PICTURES FOR EACH COUNTRY — edit this file.
 * ─────────────────────────────────────────────────────────────────────
 *  Used on the home page (choose a country) and on /sri-lanka and /japan.
 */
export type CountryPage = {
  /** Home page panel */
  teaser: string;
  panelPhoto: Photo;
  /** CSS object-position, so the best part of the picture shows in a tall, narrow panel. */
  panelFocus: string;
  /** Country page hero */
  badge: string;
  title: { before: string; accent: string; after: string };
  intro: string;
  searchHint: string;
  /** First tick under the search bar. Only promise what every tour there has. */
  promise: string;
  heroPhoto: Photo;
  /** "Where to go" section */
  placesTitle: string;
  placesText: string;
  toursTitle: string;
  toursText: string;
  whyPhoto: Photo;
  planPhoto: Photo;
  /** Search engines */
  metaTitle: string;
  metaDescription: string;
};

export const countryPages: Record<CountryCode, CountryPage> = {
  LK: {
    teaser: "Safaris, tea hills and golden beaches",
    panelPhoto: photos.hero,
    panelFocus: "50% 60%",
    badge: "Sri Lanka · hand-checked tours",
    title: { before: "Tours you can trust,", accent: "with a real person", after: "by your side." },
    intro: "Private tours, safaris and day trips across Sri Lanka, with clear prices and a local team on WhatsApp from the moment you book.",
    searchHint: "Yala, Ella, safari…",
    promise: "Free cancellation",
    heroPhoto: photos.hero,
    placesTitle: "Explore the island",
    placesText: "Ancient cities, misty tea country and golden coast — all within a few hours of each other.",
    toursTitle: "Tours our guests love",
    toursText: "Hand-picked, verified, and planned by people who live here.",
    whyPhoto: photos.elephant,
    planPhoto: photos.tea,
    metaTitle: "Sri Lanka tours, safaris & day trips",
    metaDescription: "Private Sri Lanka tours and safaris in Yala, Udawalawe, Ella and more. Clear prices, free cancellation and a local team on WhatsApp.",
  },
  JP: {
    teaser: "Temples, old streets and city lights",
    panelPhoto: japanPhotos.autumn,
    panelFocus: "50% 55%",
    badge: "Japan · private day tours by car",
    title: { before: "Japan at your own pace,", accent: "with someone who lives there", after: "to show you around." },
    intro: "Private tours by car, only for you and your group. See more in a day, skip the train changes, and ask our team in Japan anything on WhatsApp.",
    searchHint: "Kyoto, temples…",
    promise: "Only your own group",
    heroPhoto: japanPhotos.river,
    placesTitle: "Explore Japan",
    placesText: "Quiet temples, red shrine gates and old wooden streets. We're starting in Kyoto, with more places on the way.",
    toursTitle: "Our Japan tours",
    toursText: "Private days out, planned by our team in Japan.",
    whyPhoto: japanArt.gates,
    planPhoto: japanArt.fuji,
    metaTitle: "Japan private tours by car",
    metaDescription: "Private day tours in Japan by car, starting with Kyoto: Arashiyama, the Golden Pavilion, Gion and Fushimi Inari. Talk to our team in Japan on WhatsApp.",
  },
};
