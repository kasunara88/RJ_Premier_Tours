import Image from "next/image";
import { BadgeCheck, MessageCircle, ShieldCheck } from "lucide-react";
import type { CountryCode } from "@/config/countries";
import { countryPages } from "@/config/country-pages";
import { TourSearch } from "./tour-search";
import { HeroMediaFooter, HeroMotionProvider, HeroVideo, RouteChip } from "./hero-video";

/**
 * Full-bleed country hero with a floating search bar.
 * Sri Lanka plays the airport-to-anywhere journey video over its photo; Japan has no video yet.
 */
export function Hero({ code }: { code: CountryCode }) {
  const page = countryPages[code];
  const photo = page.heroPhoto;
  const hasVideo = code === "LK";
  return (
    <section className="relative isolate overflow-hidden bg-brand-950 text-white">
      <HeroMotionProvider>
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="-z-10 object-cover object-[50%_60%]"
        />
        {hasVideo && <HeroVideo />}
        {/* Readability: darker on the left/bottom where the text sits */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/90 via-brand-950/60 to-brand-950/15" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-brand-950/80 to-transparent" />

        <div className="relative mx-auto flex min-h-[calc(100svh-4.5rem)] max-w-7xl flex-col justify-center px-5 pb-28 pt-16 [text-shadow:0_2px_18px_rgb(4_33_42/0.55)] sm:px-8 lg:min-h-[720px]">
          <p className="animate-fade-up inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-medium backdrop-blur">
            <BadgeCheck className="size-4 text-gold-300" /> {page.badge}
          </p>

          <h1 className="animate-fade-up mt-6 max-w-3xl text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-7xl [animation-delay:80ms]">
            {page.title.before}{" "}
            <span className="font-serif font-medium italic text-gold-300">{page.title.accent}</span>{" "}
            {page.title.after}
          </h1>
          <p className="animate-fade-up mt-6 max-w-xl text-lg text-white/85 [animation-delay:160ms]">
            {page.intro}
          </p>

          <TourSearch country={code} hint={page.searchHint} className="animate-fade-up mt-10 max-w-4xl [animation-delay:240ms]" />

          <ul className="animate-fade-up mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85 [animation-delay:320ms]">
            <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-gold-300" /> {page.promise}</li>
            <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-gold-300" /> No hidden fees</li>
            <li className="flex items-center gap-2"><MessageCircle className="size-4 text-gold-300" /> Real people on WhatsApp</li>
          </ul>

          {hasVideo && <RouteChip className="animate-fade-up mt-8 w-fit [animation-delay:400ms]" />}
        </div>

        {hasVideo && <HeroMediaFooter photoCredit={photo.credit} photoUrl={photo.url} />}
      </HeroMotionProvider>
    </section>
  );
}
