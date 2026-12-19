import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { countries } from "@/config/countries";
import { countryPages } from "@/config/country-pages";
import { TourSearch } from "@/components/home/tour-search";

/**
 * The first screen: one tall picture per country. On a computer the panel
 * under the mouse (or keyboard focus) grows; on phones they stack.
 */
export function CountryChooser({ tourCounts }: { tourCounts: Record<string, number> }) {
  return (
    <section aria-labelledby="choose-heading" className="relative bg-brand-950 text-white">
      <div className="pointer-events-none relative z-10 px-5 pt-9 pb-7 text-center sm:px-8 lg:absolute lg:inset-x-0 lg:top-0 lg:pt-14 lg:[text-shadow:0_2px_18px_rgb(4_33_42/0.7)]">
        <h1 id="choose-heading" className="animate-fade-up text-3xl leading-tight sm:text-5xl lg:text-6xl">
          Where are you <span className="font-serif font-medium italic text-gold-300">going?</span>
        </h1>
        <p className="animate-fade-up mt-2 text-sm text-white/80 sm:text-lg [animation-delay:80ms]">Two countries, one family, a real person in each.</p>
      </div>

      <ul className="flex flex-col gap-1 lg:h-[calc(100svh-4.5rem)] lg:min-h-[620px] lg:flex-row">
        {Object.values(countries).map((c, i) => {
          const page = countryPages[c.code];
          const n = tourCounts[c.code] ?? 0;
          return (
            <li
              key={c.code}
              className="lg:min-w-0 lg:flex-1 lg:transition-[flex-grow] lg:duration-700 lg:ease-[cubic-bezier(0.22,1,0.36,1)] lg:hover:grow-[1.45] lg:focus-within:grow-[1.45] motion-reduce:transition-none"
            >
              <Link
                href={`/${c.slug}`}
                className="group relative isolate flex h-[34svh] min-h-64 items-end overflow-hidden focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-gold-300 lg:h-full"
              >
                <Image
                  src={page.panelPhoto.src}
                  alt=""
                  fill
                  priority
                  placeholder="blur"
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  style={{ objectPosition: page.panelFocus }}
                  className="-z-10 object-cover transition duration-1000 group-hover:scale-[1.04] motion-reduce:transition-none"
                />
                <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950/90 via-brand-950/20 to-transparent lg:via-brand-950/10 lg:to-brand-950/65" />
                <div
                  className="animate-fade-up w-full p-6 [text-shadow:0_2px_18px_rgb(4_33_42/0.7)] sm:p-8 lg:px-14 lg:pb-40"
                  style={{ animationDelay: `${160 + i * 100}ms` }}
                >
                  <h2 className="flex items-center gap-3 text-4xl whitespace-nowrap sm:text-5xl lg:text-6xl xl:text-7xl">
                    {c.name} <span aria-hidden className="text-2xl lg:text-4xl">{c.flag}</span>
                  </h2>
                  <p className="mt-2 text-white/85 sm:text-lg">{page.teaser}</p>
                  <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold text-brand-900 [text-shadow:none] transition group-hover:bg-coral-500 group-hover:text-white">
                    Explore {c.name}
                    {n > 0 && <span className="font-normal opacity-65">· {n} {n === 1 ? "tour" : "tours"}</span>}
                    <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="relative z-10 px-4 pt-4 pb-8 sm:px-8 lg:absolute lg:inset-x-0 lg:bottom-9 lg:p-0 lg:px-8">
        <TourSearch hint="Ella, Kyoto, safari…" className="mx-auto max-w-4xl" />
      </div>
    </section>
  );
}
