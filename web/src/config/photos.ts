/**
 * Stand-in photos from Unsplash (free under the Unsplash License:
 * https://unsplash.com/license — commercial use allowed, credit appreciated).
 * Replace with your own photos when you have them: put the file in
 * public/images/ and change `src` here. Your own photos always beat stock.
 */
import type { StaticImageData } from "next/image";
import heroSigiriya from "../../public/images/stock/hero-sigiriya.jpg";
import sigiriya from "../../public/images/stock/sigiriya.jpg";
import ella from "../../public/images/stock/ella.jpg";
import kandy from "../../public/images/stock/kandy.jpg";
import galle from "../../public/images/stock/galle.jpg";
import yalaLeopard from "../../public/images/stock/yala-leopard.jpg";
import safariElephant from "../../public/images/stock/safari-elephant.jpg";
import mirissaBeach from "../../public/images/stock/mirissa-beach.jpg";
import stiltFishermen from "../../public/images/stock/stilt-fishermen.jpg";
import teaCountry from "../../public/images/stock/tea-country.jpg";
import arashiyamaRiver from "../../public/images/japan/arashiyama-river.jpg";
import arashiyamaAutumn from "../../public/images/japan/arashiyama-autumn.jpg";
import japanFuji from "../../public/images/art/japan-fuji.jpg";
import kyotoGates from "../../public/images/art/kyoto-gates.jpg";

export type Photo = { src: StaticImageData; alt: string; credit: string; url: string };

const unsplash = (path: string) => `https://unsplash.com/photos/${path}`;

export const photos = {
  hero: { src: heroSigiriya, alt: "Sigiriya Lion Rock rising above the jungle, seen from the air", credit: "Dylan Shaw", url: unsplash("smUAKwMT8XA") },
  sigiriya: { src: sigiriya, alt: "Sigiriya rock fortress above the forest", credit: "Kseniia Zapiatkina", url: unsplash("ntkcNdUSVb4") },
  ella: { src: ella, alt: "Blue train crossing the Nine Arches Bridge in Ella", credit: "Hendrik Cornelissen", url: unsplash("jpTT_SAU034") },
  kandy: { src: kandy, alt: "Temple of the Sacred Tooth Relic in Kandy", credit: "Chathura Anuradha Subasinghe", url: unsplash("40uQmE9Zq8g") },
  galle: { src: galle, alt: "Galle Fort ramparts and lighthouse clock tower", credit: "Thilina Alagiyawanna", url: unsplash("rg9O3M_U9I8") },
  leopard: { src: yalaLeopard, alt: "Sri Lankan leopard crossing a track in Yala National Park", credit: "Rohit Varma", url: unsplash("1abfbakHeno") },
  elephant: { src: safariElephant, alt: "Wild elephant beside a safari jeep", credit: "Tom Paisley", url: unsplash("v2zEiziFb44") },
  beach: { src: mirissaBeach, alt: "Palm trees over turquoise sea at Mirissa", credit: "Dinuka Lankaloka", url: unsplash("iduEaeBB_rQ") },
  stiltFishermen: { src: stiltFishermen, alt: "Stilt fishermen on the southern coast", credit: "Daniel Klein", url: unsplash("Qx8_d5dGhrs") },
  tea: { src: teaCountry, alt: "Tea plantations in the hill country", credit: "Jerry Kavan", url: unsplash("i9eaAR4dWi8") },
} satisfies Record<string, Photo>;

/**
 * Our own drawings for Japan until real photos arrive (made by scripts/make-japan-art.mjs).
 * Kept out of `photos` because the footer credits everyone in that list to Unsplash.
 */
export const japanArt = {
  fuji: { src: japanFuji, alt: "Illustration of Mount Fuji at sunset with a pagoda and a red torii gate", credit: "", url: "" },
  gates: { src: kyotoGates, alt: "Illustration of a path through red torii gates", credit: "", url: "" },
} satisfies Record<string, Photo>;

/** Our own pictures of Japan (stills from the Arashiyama video). */
export const japanPhotos = {
  river: { src: arashiyamaRiver, alt: "A boat on the river at Arashiyama, Kyoto, between hills in autumn colours", credit: "", url: "" },
  autumn: { src: arashiyamaAutumn, alt: "Red maple trees beside the river at Arashiyama, Kyoto", credit: "", url: "" },
} satisfies Record<string, Photo>;

/** Photo per destination slug (used until destinations have uploaded hero photos). */
export const destinationPhotos: Record<string, Photo> = {
  sigiriya: photos.sigiriya,
  ella: photos.ella,
  kandy: photos.kandy,
  galle: photos.galle,
  yala: photos.leopard,
  udawalawe: photos.elephant,
  mirissa: photos.beach,
  kyoto: japanPhotos.river,
};

/** Photo per experience (tour category) slug. */
export const experiencePhotos: Record<string, Photo> = {
  "culture-heritage": photos.stiltFishermen,
  "nature-wildlife": photos.leopard,
  adventure: photos.tea,
  "beach-coast": photos.beach,
};

/** Photo per tour slug (used until tours have their own uploaded photos). */
export const tourPhotos: Record<string, Photo> = {
  "sigiriya-rock-sunrise-climb": photos.sigiriya,
  "kandy-temple-and-tea-day-tour": photos.kandy,
  "ella-nine-arch-bridge-and-little-adams-peak": photos.ella,
  "yala-national-park-private-safari": photos.leopard,
  "udawalawe-elephant-private-safari": photos.elephant,
  "ella-private-day-tour-from-hambantota": photos.tea,
  "kyoto-private-day-tour-by-car": japanPhotos.autumn,
};
