/**
 * Development seed data. Safe to run repeatedly (upserts by slug).
 * Run: npx prisma db seed
 *
 * The tours below are SAMPLE content for building the UI — replace them with
 * your real tours, prices and photos before launch.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { getCountry } from "../src/config/countries";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

// STARTER guide text: check it and rewrite it in your own words before launch.
// Local tips from your own experience are what make these pages worth reading.
const categories = [
  {
    slug: "culture-heritage",
    name: "Culture & Heritage",
    icon: "landmark",
    sortOrder: 1,
    tagline: "Ancient kingdoms, sacred temples and living traditions",
    description:
      "Sri Lanka has more than two thousand years of written history and eight UNESCO World Heritage Sites, from the rock fortress of Sigiriya to the colonial streets of Galle Fort.\n\nOur culture tours are led by local guides who bring the stories to life, and are timed to avoid the midday heat and the biggest crowds.",
    bestTime: "All year. The Cultural Triangle is driest from January to April and in July and August.",
    highlights: [
      "Sigiriya Lion Rock and its 1,500-year-old frescoes",
      "The Temple of the Sacred Tooth Relic in Kandy",
      "The ancient cities of Anuradhapura and Polonnaruwa",
      "Dambulla's painted cave temples",
      "The ramparts and lanes of Galle Fort",
    ],
  },
  {
    slug: "nature-wildlife",
    name: "Nature & Wildlife",
    icon: "trees",
    sortOrder: 2,
    tagline: "Leopards, elephants, whales and misty mountains",
    description:
      "For a small island, Sri Lanka packs in an extraordinary amount of wildlife: leopards in Yala, herds of wild elephants, blue whales off the south coast and hundreds of bird species.\n\nWe use trusted safari drivers who respect the animals and the park rules, and we plan your timing around the best seasons.",
    bestTime: "Yala: February to June. Whale watching off Mirissa: November to April. Elephants at Minneriya: July to October.",
    highlights: [
      "Leopard safaris in Yala National Park",
      "The elephant gathering at Minneriya and Kaudulla",
      "Whale and dolphin watching from Mirissa",
      "Tea country walks and waterfalls",
      "Birdwatching in Sinharaja rainforest",
    ],
  },
  {
    slug: "adventure",
    name: "Adventure",
    icon: "mountain",
    sortOrder: 3,
    tagline: "Sunrise hikes, scenic trains and white water",
    description:
      "Lace up for sunrise hikes above the clouds, ride one of the world's most scenic train lines through tea country, or raft the rapids at Kitulgala.\n\nEvery adventure tour is checked for safety, with experienced guides and the right gear.",
    bestTime: "Hill Country hikes are clearest from January to April. The Adam's Peak pilgrimage season runs from December to May.",
    highlights: [
      "Little Adam's Peak and Ella Rock hikes",
      "The Kandy to Ella train through tea country",
      "Sunrise from Pidurangala Rock",
      "White-water rafting in Kitulgala",
      "Cycling through villages and rice fields",
    ],
  },
  {
    slug: "beach-coast",
    name: "Beach & Coast",
    icon: "waves",
    sortOrder: 4,
    tagline: "Palm-fringed bays on two sunny seasons",
    description:
      "Thanks to two monsoons, there is almost always a sunny coast in Sri Lanka: the south and west from December to April, and the east from May to September.\n\nCombine beach days with snorkelling, surfing, whale watching or a sunset walk on the Galle Fort walls.",
    bestTime: "South and west coast: December to April. East coast: May to September.",
    highlights: [
      "Mirissa, Unawatuna and the south coast beaches",
      "Stilt fishermen at Koggala",
      "Surfing in Weligama and Arugam Bay",
      "Snorkelling with turtles",
      "Sunset on the Galle Fort ramparts",
    ],
  },
];

const destinations = [
  {
    slug: "sigiriya",
    isPublished: false, // hidden for now; set true to show the page again
    name: "Sigiriya",
    country: "LK",
    region: "Cultural Triangle",
    sortOrder: 1,
    tagline: "The Lion Rock fortress of a 5th-century king",
    description:
      "Rising about 200 metres above the jungle, Sigiriya was the palace and fortress of King Kashyapa in the 5th century AD. Today it is a UNESCO World Heritage Site and Sri Lanka's most famous landmark.\n\nClimb past the Mirror Wall and the painted frescoes, through the giant Lion's Paw gateway, to the palace ruins and gardens on the summit. Go early: the first hours after opening are the coolest and quietest.",
    bestTime: "January to April and July to September are driest. Start at opening time to beat the heat and the crowds.",
    gettingThere: "About 4 hours by road from Colombo or the airport. Dambulla is 30 minutes away.",
    idealStay: "1 to 2 nights, to combine Sigiriya with Dambulla and Polonnaruwa.",
    highlights: [
      "The climb to the summit palace",
      "The 5th-century frescoes and Mirror Wall",
      "Sunrise views of Sigiriya from Pidurangala Rock",
      "Dambulla Cave Temple nearby",
      "Village life and rice-field cycling",
    ],
  },
  {
    slug: "kandy",
    isPublished: false, // hidden for now; set true to show the page again
    name: "Kandy",
    country: "LK",
    region: "Hill Country",
    sortOrder: 2,
    tagline: "The last royal capital and home of the Sacred Tooth",
    description:
      "Set around a lake in the green hills, Kandy was the capital of Sri Lanka's last kingdom. The city is a UNESCO World Heritage Site and the island's cultural heart.\n\nVisit the Temple of the Sacred Tooth Relic, walk the Royal Botanical Gardens at Peradeniya, and catch a Kandyan dance show. In July or August, the Esala Perahera festival fills the streets with drummers, dancers and decorated elephants.",
    bestTime: "January to April for dry weather. July or August for the Esala Perahera festival.",
    gettingThere: "About 3 to 3.5 hours by road from Colombo, or a scenic train ride.",
    idealStay: "1 to 2 nights. It is also the starting point for the train to Ella.",
    highlights: [
      "The Temple of the Sacred Tooth Relic",
      "Royal Botanical Gardens, Peradeniya",
      "Kandy Lake and the city viewpoint",
      "Kandyan dance and drumming",
      "Tea factories and spice gardens nearby",
    ],
  },
  {
    slug: "ella",
    name: "Ella",
    country: "LK",
    region: "Hill Country",
    sortOrder: 3,
    tagline: "Tea hills, waterfalls and the Nine Arches Bridge",
    description:
      "Ella is a laid-back mountain village surrounded by tea estates, waterfalls and some of the best short hikes in Sri Lanka.\n\nWatch the blue train cross the Nine Arches Bridge, hike Little Adam's Peak at sunrise, and arrive or leave on the famous train through the hills from Kandy.",
    bestTime: "January to April is driest. Mornings are the clearest time of day all year.",
    gettingThere: "About 6 to 7 hours by the scenic train from Kandy, or roughly 5 hours by road.",
    idealStay: "2 nights, so you can hike in the cool morning hours.",
    highlights: [
      "The Nine Arches Bridge as the train crosses",
      "Sunrise on Little Adam's Peak",
      "The Ella Rock hike",
      "Ravana Falls",
      "Tea plantation visits",
    ],
  },
  {
    slug: "galle",
    name: "Galle",
    country: "LK",
    region: "South Coast",
    sortOrder: 4,
    tagline: "A walled colonial fort town by the Indian Ocean",
    description:
      "Galle Fort was first built by the Portuguese and later fortified by the Dutch in the 17th century. The whole fort is a UNESCO World Heritage Site, full of old churches, boutique cafés and galleries.\n\nWalk the ramparts at sunset, then head along the coast to Unawatuna's beach, the stilt fishermen and whale watching from Mirissa.",
    bestTime: "December to April, the south coast's dry season.",
    gettingThere: "About 2 hours from Colombo on the Southern Expressway.",
    idealStay: "1 to 2 nights, or a base for exploring the south coast.",
    highlights: [
      "Sunset on the fort ramparts",
      "The lighthouse and Dutch Reformed Church",
      "Boutique shops and cafés in the fort",
      "Unawatuna beach nearby",
      "Stilt fishermen along the coast",
    ],
  },
  {
    slug: "yala",
    name: "Yala",
    country: "LK",
    region: "South Coast",
    sortOrder: 5,
    tagline: "Leopards, elephants and wild coast in the deep south",
    description:
      "Yala National Park is Sri Lanka's best-known wildlife park, with one of the highest densities of leopards anywhere in the world. Elephants, sloth bears, spotted deer, crocodiles and hundreds of bird species share its scrub forest, lagoons and rocky outcrops.\n\nSafaris run in the early morning and late afternoon, when the animals are most active. The park is about 50 minutes from Hambantota.",
    bestTime: "February to June. Part of the park usually closes for a few weeks around September.",
    gettingThere: "About 50 minutes by road from Hambantota, or 35 minutes from Tissamaharama.",
    idealStay: "A morning or afternoon safari, from Hambantota or Tissamaharama.",
    highlights: [
      "Leopards on the rocks and tracks",
      "Elephants at the waterholes",
      "Sloth bears in the dry season",
      "Crocodiles, deer and wild buffalo",
      "Painted storks, peacocks and eagles",
    ],
  },
  {
    slug: "udawalawe",
    name: "Udawalawe",
    country: "LK",
    region: "South Coast",
    sortOrder: 6,
    tagline: "The best place in Sri Lanka to see wild elephants",
    description:
      "Udawalawe National Park is built around a large reservoir and open grassland, which makes its elephants easy to see: herds with young calves are seen on almost every safari.\n\nCrocodiles, water buffalo, deer, wild boar and many birds live here too. The park is about 50 minutes from Hambantota.",
    bestTime: "All year. Mornings (8 am to 12 pm) and afternoons (2 pm to 6 pm) are best for animals.",
    gettingThere: "About 50 minutes by road from Hambantota.",
    idealStay: "A half-day safari, easy to combine with the south coast.",
    highlights: [
      "Herds of wild elephants with calves",
      "Crocodiles in the reservoir",
      "Water buffalo, deer and wild boar",
      "Birds of prey and water birds",
    ],
  },
  {
    slug: "kyoto",
    name: "Kyoto",
    country: "JP",
    region: "Kansai",
    isPublished: true,
    sortOrder: 20,
    tagline: "Golden temples, bamboo groves and old lantern-lit streets",
    description:
      "Kyoto was Japan's capital for more than a thousand years, and it still has temples, shrines and traditional wooden streets in every part of the city.\n\nThe main sights are spread out, from Arashiyama in the west to Fushimi Inari in the south, so a private car lets you see far more in one day.",
    bestTime: "Late March to early April for cherry blossom, and mid to late November for autumn colours. Both are very busy, so book early.",
    gettingThere: "About 15 minutes from Osaka and a little over 2 hours from Tokyo by bullet train.",
    idealStay: "Two to three days, or one full day by car for the main sights.",
    highlights: [
      "Arashiyama and its bamboo grove",
      "Kinkaku-ji, the Golden Pavilion",
      "The red gates of Fushimi Inari",
      "Kiyomizu-dera temple above the city",
      "Gion, the old geisha district",
    ],
  },
];

type SampleTour = {
  slug: string;
  title: string;
  destination: string;
  categories: string[];
  summary: string;
  durationMinutes: number;
  /** Longer text for the tour page; defaults to the summary. */
  description?: string;
  basePrice: number;
  childPrice?: number;
  /** Private tours priced per group: [1 guest, 2 guests, ...]. basePrice should equal the first. */
  groupPrices?: number[];
  maxGroupSize?: number;
  depositPercent?: number;
  /** Start time(s) in the place's own local time, e.g. 7 or [5, 13.5] for 5:00 and 13:30. [] = no dates yet. */
  departureHour: number | number[];
  highlights: string[];
  included: string[];
  excluded: string[];
  itinerary: { title: string; durationMin?: number }[];
  extras: { name: string; price: number; perGuest: boolean }[];
  goodToKnow: GoodToKnow;
  /** false = kept as a draft: hidden from the site, easy to bring back. */
  published?: boolean;
  /** No price yet: shown as "Price on request", guests ask on WhatsApp. Use with basePrice 0. */
  onRequest?: boolean;
};

/** The tour page's "Good to know" details. */
type GoodToKnow = {
  meetingPoint: string;
  pickupInfo?: string;
  fitnessLevel: "EASY" | "MODERATE" | "CHALLENGING";
  activityNote: string;
  minAge?: number;
  accessibility?: string;
  whatToBring: string[];
  goodToKnow: string[];
};

const tours: SampleTour[] = [
  {
    slug: "sigiriya-rock-sunrise-climb",
    published: false, // hidden for now
    title: "Sigiriya Rock Fortress Sunrise Climb",
    destination: "sigiriya",
    categories: ["culture-heritage", "adventure"],
    summary: "Beat the heat and the crowds with a guided sunrise climb of the Lion Rock.",
    durationMinutes: 240,
    basePrice: 65,
    childPrice: 35,
    depositPercent: 20,
    departureHour: 5,
    highlights: ["Sunrise from the summit", "Ancient frescoes", "Licensed local guide"],
    included: ["Hotel pickup in Sigiriya/Dambulla", "Guide", "Bottled water"],
    excluded: ["Site entrance ticket", "Tips"],
    itinerary: [
      { title: "Hotel pickup", durationMin: 20 },
      { title: "Climb to the summit", durationMin: 90 },
      { title: "Sunrise & palace ruins", durationMin: 60 },
      { title: "Descent via the Lion's Paw", durationMin: 50 },
    ],
    extras: [{ name: "Village breakfast", price: 8, perGuest: true }],
    goodToKnow: {
      meetingPoint: "Your hotel in Sigiriya or Dambulla",
      pickupInfo: "Free pickup from hotels in Sigiriya and Dambulla. We confirm the exact time on WhatsApp the day before.",
      fitnessLevel: "CHALLENGING",
      activityNote: "About 1,200 steps to the summit, including steep, narrow metal stairs",
      accessibility: "Not suitable for wheelchairs or for anyone with a strong fear of heights",
      whatToBring: ["Shoes with good grip", "Hat and sunscreen", "A light layer for the windy summit", "Cash or card for the entrance ticket"],
      goodToKnow: [
        "Foreign visitors buy the Sigiriya entrance ticket at the site. It isn't included in the price.",
        "Wild hornets sometimes nest on the rock: keep quiet where the signs ask you to.",
        "We start early to reach the top before the heat and the crowds.",
      ],
    },
  },
  {
    slug: "kandy-temple-and-tea-day-tour",
    published: false, // hidden for now
    title: "Kandy Temple of the Tooth & Tea Country Day Tour",
    destination: "kandy",
    categories: ["culture-heritage"],
    summary: "Sri Lanka's sacred Temple of the Tooth, a tea factory visit and the Peradeniya gardens.",
    durationMinutes: 480,
    basePrice: 89,
    childPrice: 45,
    departureHour: 8,
    highlights: ["Temple of the Sacred Tooth Relic", "Tea factory tasting", "Royal Botanical Gardens"],
    included: ["Private air-conditioned vehicle", "English-speaking driver-guide", "Tea tasting"],
    excluded: ["Entrance tickets", "Lunch"],
    itinerary: [
      { title: "Temple of the Tooth", durationMin: 90 },
      { title: "Tea factory & tasting", durationMin: 75 },
      { title: "Lunch break", durationMin: 60 },
      { title: "Peradeniya Botanical Gardens", durationMin: 120 },
    ],
    extras: [{ name: "Kandyan cultural dance show", price: 12, perGuest: true }],
    goodToKnow: {
      meetingPoint: "Your hotel in Kandy",
      pickupInfo: "Pickup from any hotel in Kandy city. Staying further out? Tell us and we'll quote the extra distance.",
      fitnessLevel: "EASY",
      activityNote: "Short walks between stops, about 3 km on foot in total",
      accessibility: "The temple has steps; the gardens have flat paths. Ask us about wheelchair access before booking.",
      whatToBring: ["Clothes that cover shoulders and knees", "Socks: temple floors get hot", "Cash for entrance tickets and lunch"],
      goodToKnow: [
        "At the Temple of the Tooth, take off shoes and hats, and cover your shoulders and knees.",
        "Photos aren't allowed in some shrine rooms. Your guide will tell you where.",
        "The temple is busiest during the morning and evening offering ceremonies (puja).",
      ],
    },
  },
  {
    slug: "ella-nine-arch-bridge-and-little-adams-peak",
    title: "Ella: Nine Arch Bridge & Little Adam's Peak Hike",
    destination: "ella",
    categories: ["nature-wildlife", "adventure"],
    summary: "An easy morning hike to Ella's most famous viewpoints, timed for the train crossing.",
    durationMinutes: 210,
    basePrice: 35,
    childPrice: 20,
    departureHour: 7,
    highlights: ["Watch the train cross Nine Arch Bridge", "Panoramic views from Little Adam's Peak"],
    included: ["Local hiking guide", "Snacks & water"],
    excluded: ["Transport to Ella"],
    itinerary: [
      { title: "Little Adam's Peak hike", durationMin: 100 },
      { title: "Walk to Nine Arch Bridge", durationMin: 50 },
      { title: "Train crossing & photos", durationMin: 60 },
    ],
    extras: [{ name: "Tuk-tuk return to hotel", price: 5, perGuest: false }],
    goodToKnow: {
      meetingPoint: "Ella railway station",
      pickupInfo: "No hotel pickup. Add a tuk-tuk back to your hotel when you book.",
      fitnessLevel: "MODERATE",
      activityNote: "About 6 km on foot, with a steady climb and some steps",
      minAge: 6,
      accessibility: "Not wheelchair accessible: uneven paths, steps and railway tracks",
      whatToBring: ["Walking shoes", "Refillable water bottle", "Rain jacket: the weather changes fast", "Camera for the train"],
      goodToKnow: [
        "Train times can change at short notice. Your guide tracks the train so you don't miss the crossing.",
        "Always step off the tracks when a train is coming.",
        "Paths can be slippery after rain.",
      ],
    },
  },

  // ─── Private tours from Hambantota (prices 5% below DN Tours, per group) ───
  {
    slug: "yala-national-park-private-safari",
    title: "Yala National Park Private Jeep Safari from Hambantota",
    destination: "yala",
    categories: ["nature-wildlife"],
    summary: "Your own 4x4 jeep through Yala for 4 to 5 hours, looking for leopards, elephants and bears. Park tickets and hotel pickup included.",
    description:
      "Yala is where most people see their first wild leopard. On this private safari the jeep is yours alone: your guide reads the tracks, listens for alarm calls and takes you where the animals are, at your pace.\n\nWe collect you from your hotel, guesthouse or Hambantota Port, drive about 50 minutes to the park, and spend 4 to 5 hours on the game drive before bringing you back. The jeep, park entrance tickets and transport are all in the price, which is for your whole group.",
    durationMinutes: 390,
    basePrice: 199,
    groupPrices: [199, 251, 294],
    maxGroupSize: 4,
    departureHour: [5, 13],
    highlights: [
      "Elephants, sloth bears, leopards and deer",
      "Crocodiles and many bird species",
      "4 to 5 hours of wildlife viewing",
      "A private jeep, just for your group",
    ],
    included: [
      "Private 4x4 safari jeep",
      "National park entrance tickets",
      "Pickup and drop-off at your Hambantota hotel or the port",
      "Private air-conditioned vehicle and guide",
      "Bottled water and a fresh king coconut",
    ],
    excluded: ["Meals and drinks", "Personal expenses"],
    itinerary: [
      { title: "Pickup and drive to Yala (54 km)", durationMin: 50 },
      { title: "Private game drive in the park", durationMin: 270 },
      { title: "Drive back to your hotel or the port", durationMin: 50 },
    ],
    extras: [
      { name: "Pickup from Mattala Airport (HRI)", price: 23, perGuest: false },
      { name: "Drop-off at Mattala Airport after the safari", price: 23, perGuest: false },
    ],
    goodToKnow: {
      meetingPoint: "Your hotel or guesthouse in the Hambantota area, or Hambantota Port",
      pickupInfo: "Free pickup and drop-off at hotels and guesthouses around Hambantota, or Hambantota Port. Coming straight from Mattala Airport? Add airport pickup when you book. We confirm the time on WhatsApp the evening before.",
      fitnessLevel: "EASY",
      activityNote: "You stay in the jeep the whole time. The tracks are bumpy in places.",
      accessibility: "Safari jeeps have a high step. Tell us if anyone needs help getting in.",
      whatToBring: ["Hat and sunscreen", "Binoculars", "Camera with a zoom lens", "Clothes in neutral colours", "A light jacket for early mornings"],
      goodToKnow: [
        "The price is for your whole group (up to 4 guests), not per person.",
        "Park ticket prices can change with government taxes.",
        "Part of Yala usually closes for a few weeks around September. We'll tell you if your date is affected.",
        "Animals are wild, so sightings can't be guaranteed. Mornings and late afternoons are best.",
      ],
    },
  },
  {
    slug: "udawalawe-elephant-private-safari",
    title: "Udawalawe Private Elephant Safari from Hambantota",
    destination: "udawalawe",
    categories: ["nature-wildlife"],
    summary: "A private 3 to 4 hour jeep safari in Sri Lanka's best park for wild elephants. Jeep, park tickets and hotel pickup included.",
    description:
      "Udawalawe is famous for its elephants: herds with young calves graze the open grassland and come down to the reservoir to drink, so you can watch them up close. Look out for crocodiles, water buffalo, deer, wild boar and birds of prey too.\n\nWe collect you from your hotel, guesthouse or Hambantota Port, drive about 50 minutes to the park, and spend 3 to 4 hours on a private game drive. Morning (8 am to 12 pm) and afternoon (2 pm to 6 pm) safaris are best for animals. The price is for your whole group.",
    durationMinutes: 330,
    basePrice: 199,
    groupPrices: [199, 251, 294],
    maxGroupSize: 4,
    departureHour: [7, 13],
    highlights: [
      "Famous for wild elephants",
      "Crocodiles and many bird species",
      "Deer and wild boar",
      "3 to 4 hours of wildlife viewing",
    ],
    included: [
      "Private 4x4 safari jeep",
      "National park entrance tickets",
      "Pickup and drop-off at your Hambantota hotel or the port",
      "Private air-conditioned vehicle and guide",
      "Bottled water and a fresh king coconut",
    ],
    excluded: ["Meals and drinks", "Personal expenses"],
    itinerary: [
      { title: "Pickup and drive to Udawalawe (58 km)", durationMin: 50 },
      { title: "Private game drive in the park", durationMin: 210 },
      { title: "Drive back to your hotel or the port", durationMin: 50 },
    ],
    extras: [
      { name: "Pickup from Mattala Airport (HRI)", price: 23, perGuest: false },
      { name: "Drop-off at Mattala Airport after the safari", price: 23, perGuest: false },
    ],
    goodToKnow: {
      meetingPoint: "Your hotel or guesthouse in the Hambantota area, or Hambantota Port",
      pickupInfo: "Free pickup and drop-off at hotels and guesthouses around Hambantota, or Hambantota Port. Coming straight from Mattala Airport? Add airport pickup when you book. We confirm the time on WhatsApp the evening before.",
      fitnessLevel: "EASY",
      activityNote: "You stay in the jeep the whole time. The tracks are bumpy in places.",
      accessibility: "Safari jeeps have a high step. Tell us if anyone needs help getting in.",
      whatToBring: ["Hat and sunscreen", "Binoculars", "Camera with a zoom lens", "Clothes in neutral colours"],
      goodToKnow: [
        "The price is for your whole group (up to 4 guests), not per person.",
        "Park ticket prices can change with government taxes.",
        "Please don't feed the elephants, even if they come close to the jeep.",
      ],
    },
  },
  {
    slug: "ella-private-day-tour-from-hambantota",
    title: "Ella Private Day Tour from Hambantota",
    destination: "ella",
    categories: ["adventure", "nature-wildlife"],
    summary: "A full day in Ella's cool hills with your own car and guide: pick 4 or 5 sights such as Nine Arches Bridge, Ravana Falls and Little Adam's Peak.",
    description:
      "Ella is a small mountain town with a mild climate, tea estates and waterfalls, in country linked to the legend of King Ravana. It's one of the most loved places in Sri Lanka, with good restaurants of every kind.\n\nYou choose 4 or 5 stops for the day from: Ravana Falls, Little Adam's Peak, the Nine Arches Bridge, a train ride, Ravana Cave, a tea factory tour, a temple and a spice garden. We pick you up in Hambantota, drive into the hills and plan the day around what you choose. The price is per vehicle, for up to 4 guests.",
    durationMinutes: 600,
    basePrice: 104,
    groupPrices: [104],
    maxGroupSize: 4,
    departureHour: 6,
    highlights: [
      "Ravana Falls",
      "Little Adam's Peak",
      "Nine Arches Bridge, built in British times",
      "A train ride through the hills",
      "Ravana Cave, a temple and a spice garden",
      "Tea factory tour",
    ],
    included: [
      "Private air-conditioned vehicle (up to 4 guests)",
      "Professional guide",
      "Pickup and drop-off at your Hambantota hotel or the port",
      "Bottled water and a fresh king coconut",
    ],
    excluded: [
      "Train tickets",
      "Tuk-tuk to the Nine Arches Bridge (about US$7)",
      "Tea factory tour (about US$10)",
      "Entrance fees, paid in cash at each place",
      "Meals and drinks",
      "Personal expenses",
    ],
    itinerary: [
      { title: "Pickup in Hambantota and drive into the hills", durationMin: 150 },
      { title: "Your choice of 4 or 5 Ella sights", durationMin: 300 },
      { title: "Drive back to your hotel or the port", durationMin: 150 },
    ],
    extras: [
      { name: "Pickup from Mattala Airport (HRI)", price: 23, perGuest: false },
      { name: "Drop-off at Mattala Airport after the tour", price: 23, perGuest: false },
    ],
    goodToKnow: {
      meetingPoint: "Your hotel or guesthouse in the Hambantota area, or Hambantota Port",
      pickupInfo: "Free pickup and drop-off at hotels and guesthouses around Hambantota, or Hambantota Port. Coming straight from Mattala Airport? Add airport pickup when you book. We confirm the time on WhatsApp the evening before.",
      fitnessLevel: "MODERATE",
      activityNote: "Some walking and steps, depending on the sights you choose. Little Adam's Peak is a steady climb.",
      accessibility: "Several sights have steps and uneven paths. Tell us your needs and we'll plan easier stops.",
      whatToBring: ["Comfortable walking shoes", "Cash (US$ or rupees) for tickets", "A light jacket: Ella is cooler", "Rain jacket", "Camera"],
      goodToKnow: [
        "The price is per vehicle for up to 4 guests, not per person.",
        "Choose 4 or 5 stops for one day. Your guide helps you plan the order.",
        "Train tickets, the Nine Arches tuk-tuk and the tea factory tour are paid on the day.",
        "Ella is about 2.5 hours from Hambantota, so the day starts early.",
      ],
    },
  },
  {
    // From the Viator listing 5719714P2. Shown as "Price on request" until we have the price,
    // group size, start time, what's included and pickup details. Then remove `onRequest`.
    slug: "kyoto-private-day-tour-by-car",
    onRequest: true,
    title: "Kyoto Private Day Tour by Car",
    destination: "kyoto",
    categories: ["culture-heritage"],
    summary: "See Kyoto's most famous sights in one comfortable day with a private car: Arashiyama, the Golden Pavilion, Nishiki Market, Gion, Kiyomizu-dera and Fushimi Inari.",
    description:
      "Kyoto's best-known places are spread across the whole city, and getting between them by bus or train takes time. With a private car you can see six of them in one day, without carrying bags or changing lines.\n\nThe day takes in the bamboo groves of Arashiyama, the Golden Pavilion, the food stalls of Nishiki Market, the old streets of Gion, the hillside temple of Kiyomizu-dera and the thousands of red gates at Fushimi Inari. It's a private tour, so it's only you and your group.",
    durationMinutes: 510,
    basePrice: 0, // TODO: real price
    departureHour: [], // TODO: start time
    highlights: [
      "Arashiyama and its bamboo grove",
      "Kinkaku-ji, the Golden Pavilion",
      "Nishiki Market, known as Kyoto's kitchen",
      "The traditional streets of Gion",
      "Kiyomizu-dera temple",
      "The red gates of Fushimi Inari Taisha",
    ],
    included: [], // TODO
    excluded: [], // TODO
    itinerary: [
      { title: "Arashiyama", durationMin: 90 },
      { title: "Kinkaku-ji (Golden Pavilion)", durationMin: 60 },
      { title: "Nishiki Market", durationMin: 60 },
      { title: "Gion", durationMin: 60 },
      { title: "Kiyomizu-dera Temple", durationMin: 90 },
      { title: "Fushimi Inari Taisha Shrine", durationMin: 60 },
    ],
    extras: [],
    goodToKnow: {
      meetingPoint: "", // TODO
      fitnessLevel: "MODERATE",
      activityNote: "Some walking at each stop, with slopes and steps at Kiyomizu-dera and Fushimi Inari.",
      whatToBring: ["Comfortable walking shoes", "Cash (yen) for snacks and small shops", "Camera"],
      goodToKnow: ["This is a private tour: only your own group takes part.", "We agree the pickup place and start time with you on WhatsApp."],
    },
  },
];

/** "+05:30" → 330. Neither country uses daylight saving. */
function offsetMinutes(utcOffset: string) {
  const [h, m] = utcOffset.slice(1).split(":").map(Number);
  return (utcOffset.startsWith("-") ? -1 : 1) * (h * 60 + m);
}

/** Daily departures for the next `days` days, starting tomorrow, at local hour(s) in the tour's country. */
function departures(localHours: number | number[], utcOffset: string, days = 45) {
  const out: Date[] = [];
  const today = new Date();
  for (let i = 1; i <= days; i++) {
    for (const h of [localHours].flat()) {
      const utc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i, Math.floor(h), Math.round((h % 1) * 60));
      out.push(new Date(utc - offsetMinutes(utcOffset) * 60_000));
    }
  }
  return out;
}

async function main() {
  for (const c of categories) {
    await db.category.upsert({ where: { slug: c.slug }, update: c, create: c });
  }
  for (const d of destinations) {
    await db.destination.upsert({ where: { slug: d.slug }, update: d, create: d });
  }

  // RJ Global Travels is the first (house) vendor; Phase 2 vendors join alongside it.
  const house = await db.vendor.upsert({
    // The slug is an internal key from before the rename; changing it would create a second vendor.
    where: { slug: "rj-premier-tours" },
    update: { name: "RJ Global Travels" },
    create: {
      name: "RJ Global Travels",
      slug: "rj-premier-tours",
      email: "bookings@example.com", // replace with your real bookings address
      isHouse: true,
      status: "APPROVED",
    },
  });

  for (const t of tours) {
    if (t.published !== false && !t.onRequest && t.basePrice <= 0) throw new Error(`${t.slug} has no price, so it can't be published.`);
    const destination = await db.destination.findUniqueOrThrow({ where: { slug: t.destination } });
    const country = getCountry(destination.country);
    const data = {
      title: t.title,
      timezone: country.timeZone,
      summary: t.summary,
      description: t.description ?? t.summary,
      durationMinutes: t.durationMinutes,
      basePrice: t.basePrice,
      childPrice: t.childPrice,
      groupPrices: t.groupPrices ?? [],
      ...(t.maxGroupSize && { maxGroupSize: t.maxGroupSize }),
      currency: "USD",
      depositPercent: t.depositPercent,
      highlights: t.highlights,
      included: t.included,
      excluded: t.excluded,
      ...t.goodToKnow,
      isVerified: !t.onRequest, // the badge means our team has checked every detail
      status: t.published === false ? ("DRAFT" as const) : ("PUBLISHED" as const),
      vendorId: house.id,
      destinationId: destination.id,
    };

    const tour = await db.tour.upsert({
      where: { slug: t.slug },
      update: { ...data, categories: { set: t.categories.map((slug) => ({ slug })) } },
      create: { ...data, slug: t.slug, categories: { connect: t.categories.map((slug) => ({ slug })) } },
    });

    // Rebuild child rows so the seed stays idempotent.
    await db.itineraryStop.deleteMany({ where: { tourId: tour.id } });
    await db.itineraryStop.createMany({
      data: t.itinerary.map((s, position) => ({ ...s, position, tourId: tour.id })),
    });
    await db.tourExtra.deleteMany({ where: { tourId: tour.id, bookings: { none: {} } } });
    await db.tourExtra.createMany({ data: t.extras.map((e) => ({ ...e, tourId: tour.id })) });
    // Sample departures: replace any that have no bookings yet.
    await db.tourAvailability.deleteMany({ where: { tourId: tour.id, bookings: { none: {} } } });
    await db.tourAvailability.createMany({
      // A private tour's departure is one vehicle: capacity = its group size.
      data: departures(t.departureHour, country.utcOffset).map((startsAt) => ({ tourId: tour.id, startsAt, capacity: t.groupPrices ? t.maxGroupSize ?? 4 : 12 })),
      skipDuplicates: true,
    });
  }

  const counts = {
    vendors: await db.vendor.count(),
    tours: await db.tour.count(),
    departures: await db.tourAvailability.count(),
  };
  console.log("Seeded:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
