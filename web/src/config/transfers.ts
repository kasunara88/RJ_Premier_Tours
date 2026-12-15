import type { CountryCode } from "@/config/countries";

/**
 * Private airport transfers. Prices are per vehicle, in US$, 5% below the
 * DN Tours rates (rounded down to whole dollars). The same price applies in
 * both directions (airport → hotel, or hotel → airport).
 *
 * Edit routes and prices here; the pages, form and server all read this file.
 */
export type TransferRoute = { id: string; to: string; km: number; minutes: number; price: number };

export type Airport = {
  slug: string;
  /** Country the airport is in (see src/config/countries.ts). */
  country: CountryCode;
  code: string;
  name: string;
  shortName: string;
  intro: string;
  /** Where the driver meets you. */
  meeting: string;
  routes: TransferRoute[];
};

export const transferRules = {
  /** A sedan takes up to this many passengers; bigger groups get a van. */
  sedanMaxPassengers: 3,
  /** Van surcharge on the sedan price, in percent. */
  vanSurchargePercent: 20,
  /** Bigger groups than this: ask on WhatsApp. */
  maxPassengers: 8,
  /** Requests from one email per day, to stop spam. */
  maxRequestsPerEmailPerDay: 4,
};

const route = (to: string, km: number, minutes: number, price: number): TransferRoute => ({
  id: to.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  to,
  km,
  minutes,
  price,
});

export const airports: Airport[] = [
  {
    slug: "mattala-airport",
    country: "LK",
    code: "HRI",
    name: "Mattala Rajapaksa International Airport",
    shortName: "Mattala Airport",
    intro:
      "The closest international airport to Hambantota, about 25 minutes away. Ideal if you're staying in the south: Hambantota, Yala, Tangalle or Mirissa.",
    meeting: "Your driver waits at arrivals with a name board.",
    routes: [
      route("Shangri-La Hambantota", 34, 45, 23),
      route("Tissamaharama", 35, 50, 47),
      route("Tangalle", 60, 75, 47),
      route("Hiriketiya", 75, 90, 61),
      route("Ella", 90, 120, 76),
      route("Matara", 95, 135, 66),
      route("Mirissa", 100, 140, 71),
      route("Weligama", 102, 145, 76),
      route("Unawatuna", 120, 165, 80),
      route("Galle", 120, 165, 80),
      route("Hikkaduwa", 140, 180, 95),
      route("Arugam Bay", 175, 195, 104),
      route("Bentota", 180, 210, 104),
      route("Mount Lavinia", 216, 240, 109),
      route("Pasikuda", 250, 270, 133),
    ],
  },
  {
    slug: "katunayake-airport",
    country: "LK",
    code: "CMB",
    name: "Bandaranaike International Airport (Katunayake)",
    shortName: "Katunayake Airport",
    intro:
      "Sri Lanka's main international airport, near Colombo. We drive you anywhere on the island, using the expressway to the south coast.",
    meeting: "Your driver waits at arrivals with a name board.",
    routes: [
      route("Negombo", 10, 15, 14),
      route("Colombo city", 35, 45, 28),
      route("Kandy", 120, 210, 85),
      route("Sigiriya / Dambulla", 170, 240, 104),
      route("Galle", 180, 180, 95),
      route("Mirissa", 200, 210, 104),
      route("Hambantota", 260, 270, 133),
      route("Ella", 280, 360, 142),
    ],
  },
];

export function getAirport(slug: string) {
  return airports.find((a) => a.slug === slug) ?? null;
}

export function vehicleFor(passengers: number) {
  return passengers > transferRules.sedanMaxPassengers ? "van" : "car";
}

/** Price for one transfer, per vehicle: the route price, plus the van surcharge for bigger groups. */
export function transferPrice(route: TransferRoute, passengers: number) {
  return vehicleFor(passengers) === "van"
    ? Math.round(route.price * (1 + transferRules.vanSurchargePercent / 100))
    : route.price;
}

export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} h${m ? ` ${m} min` : ""}` : `${m} min`;
}
