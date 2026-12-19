import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Check, Compass, Route, X } from "lucide-react";
import { TourCard, TourCardSkeleton } from "@/components/tour-card";
import { SortSelect, TourFilterBar } from "@/components/tour-filters";
import { WhatsAppButton } from "@/components/whatsapp";
import { RememberCountry } from "@/components/country";
import { Money } from "@/components/currency";
import { photos } from "@/config/photos";
import { DURATIONS, SORTS, getFilterOptions, listTours, parseTourFilters, type TourFilters } from "@/lib/tours";
import { getCountry, joinCountryNames } from "@/config/countries";

export async function generateMetadata(): Promise<Metadata> {
  const where = joinCountryNames((await getFilterOptions()).countries);
  return {
    title: `Tours & day trips in ${where}`,
    description: `Private tours and day trips in ${where}, with clear prices and a real local person on WhatsApp.`,
    alternates: { canonical: "/tours" },
  };
}

/** "in Sri Lanka" (or "in Sri Lanka & Japan" once Japan has tours). */
async function HeadingPlace() {
  const { countries } = await getFilterOptions();
  return <>in {joinCountryNames(countries)}</>;
}

const durationLabels = Object.fromEntries(Object.entries(DURATIONS).map(([k, v]) => [k, v.label]));

/** Link to /tours with some filters changed (undefined removes one). Sort "recommended" is the default. */
function toursHref(filters: TourFilters, patch: Partial<Record<keyof TourFilters, string | number | undefined>>) {
  const merged: Record<string, unknown> = { ...filters, ...patch };
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) {
    if (v !== undefined && v !== "" && !(k === "sort" && v === "recommended")) params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `/tours?${qs}` : "/tours";
}

export default function ToursPage({ searchParams }: PageProps<"/tours">) {
  const photo = photos.leopard;
  return (
    <main className="flex-1 bg-sand-50">
      <section className="relative isolate overflow-hidden bg-brand-950 text-white">
        <Image src={photo.src} alt="" fill priority placeholder="blur" sizes="100vw" className="-z-10 object-cover opacity-45" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/90 via-brand-950/60 to-brand-950/20" />
        <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 [text-shadow:0_2px_18px_rgb(4_33_42/0.5)] sm:px-8 sm:pt-16 sm:pb-28">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-300">Private · planned by locals</p>
          <h1 className="mt-3 max-w-3xl text-4xl sm:text-6xl">
            Tours &amp; day trips <span className="font-serif font-medium italic text-gold-300"><HeadingPlace /></span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/80">
            No hidden fees, and a real person on WhatsApp before, during and after your tour.
          </p>
        </div>
      </section>

      <Suspense fallback={<ResultsSkeleton />}>
        <ToursResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ToursResults({ searchParams }: { searchParams: PageProps<"/tours">["searchParams"] }) {
  const parsed = parseTourFilters(await searchParams);
  const options = await getFilterOptions();
  // The slider always sends a value; at (or above) the top price it means "any price".
  const filters = parsed.maxPrice && parsed.maxPrice >= options.maxPrice ? { ...parsed, maxPrice: undefined } : parsed;
  const tours = await listTours(filters);
  const categories = filters.country ? (options.categoriesByCountry[filters.country] ?? []) : options.categories;

  return (
    <div className="relative mx-auto -mt-12 max-w-7xl px-4 pb-24 sm:px-8">
      <RememberCountry code={filters.country} />
      {/* Stays in view under the header on desktop while scrolling the results */}
      <div className="z-30 lg:sticky lg:top-[5.25rem]">
        <TourFilterBar filters={filters} options={{ maxPrice: options.maxPrice, durations: durationLabels }} />
      </div>

      {/* Quick picks: places and kinds of trip */}
      <nav aria-label="Quick filters" className="-mx-4 mt-5 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <ul className="flex w-max items-center gap-2 pb-1 sm:w-auto sm:flex-wrap">
          {options.countries.length > 1 && (
            <>
              {options.countries.map((code) => {
                const c = getCountry(code);
                const on = filters.country === code;
                return (
                  <li key={code}>
                    <Chip href={toursHref(filters, { country: on ? undefined : code, destination: undefined })} active={on} tone="country">
                      <span aria-hidden>{c.flag}</span> {c.name}
                    </Chip>
                  </li>
                );
              })}
              <li aria-hidden className="mx-1 h-6 w-px bg-ink/10" />
            </>
          )}
          <li>
            <Chip href={toursHref(filters, { destination: undefined, category: undefined })} active={!filters.destination && !filters.category}>
              All tours
            </Chip>
          </li>
          {options.destinations.filter((d) => !filters.country || d.country === filters.country).map((d) => {
            const on = filters.destination === d.slug;
            return (
              <li key={d.slug}>
                <Chip href={toursHref(filters, { destination: on ? undefined : d.slug })} active={on}>{d.name}</Chip>
              </li>
            );
          })}
          {categories.length > 0 && <li aria-hidden className="mx-1 h-6 w-px bg-ink/10" />}
          {categories.map((c) => {
            const on = filters.category === c.slug;
            return (
              <li key={c.slug}>
                <Chip href={toursHref(filters, { category: on ? undefined : c.slug })} active={on} tone="gold">{c.name}</Chip>
              </li>
            );
          })}
        </ul>
      </nav>

      <section aria-live="polite" className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-ink/70">
            <span className="font-semibold text-ink">{tours.length}</span> {tours.length === 1 ? "tour" : "tours"} found
          </p>
          <SortSelect filters={filters} sorts={SORTS} />
        </div>

        <ActiveFilters filters={filters} />

        {tours.length > 0 ? (
          <>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {tours.map((t, i) => (
                <div key={t.id} className="flex [&>a]:flex-1">
                  <TourCard tour={t} priority={i < 3} />
                </div>
              ))}
            </div>
            <PlanTripBanner country={filters.country} />
          </>
        ) : (
          <div className="mt-8 rounded-card bg-white p-10 text-center shadow-sm ring-1 ring-ink/5">
            <Compass className="mx-auto size-12 text-brand-100" />
            <h2 className="mt-4 text-2xl text-brand-900">No tours match those filters</h2>
            <p className="mx-auto mt-2 max-w-md text-ink/60">
              Try another date or fewer filters. Or tell us what you&apos;re after and we&apos;ll plan a private trip for you.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/plan-trip" className="rounded-full bg-coral-500 px-6 py-3 font-semibold text-white transition hover:bg-coral-600">
                Plan my trip
              </Link>
              <Link href="/tours" className="rounded-full px-6 py-3 font-semibold text-brand-700 ring-1 ring-brand-100 transition hover:bg-brand-50">
                Show all tours
              </Link>
              <WhatsAppButton
                variant="outline"
                label="Ask on WhatsApp"
                className="rounded-full! px-6! py-3!"
                message={`Hi RJ Global Travels! I couldn't find a tour that fits${filters.date ? ` on ${filters.date}` : ""}${filters.guests ? ` for ${filters.guests} guests` : ""}. Can you help?`}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function Chip({ href, active, tone = "brand", children }: {
  href: string;
  active: boolean;
  tone?: "brand" | "gold" | "country";
  children: React.ReactNode;
}) {
  const on =
    tone === "gold" ? "bg-gold-300 text-brand-950 ring-gold-500/50"
    : tone === "country" ? "bg-brand-950 text-white ring-brand-950"
    : "bg-brand-700 text-white ring-brand-700";
  return (
    <Link href={href} aria-current={active ? "page" : undefined} scroll={false}
      className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${
        active ? on : "bg-white text-ink/75 ring-ink/10 hover:text-brand-900 hover:ring-brand-500/50"
      }`}>
      {active && <Check className="size-4" />} {children}
    </Link>
  );
}

/** Removable chips for filters set from the bar or the panel (places and kinds of trip show as quick picks above). */
function ActiveFilters({ filters }: { filters: TourFilters }) {
  const label: Partial<Record<keyof TourFilters, React.ReactNode>> = {
    q: filters.q && `“${filters.q}”`,
    country: filters.country && getCountry(filters.country).name,
    date: filters.date &&
      new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(
        new Date(`${filters.date}T00:00:00Z`),
      ),
    guests: filters.guests ? `${filters.guests} guests` : undefined,
    duration: filters.duration && DURATIONS[filters.duration].label,
    maxPrice: filters.maxPrice ? <>Up to <Money amount={filters.maxPrice} /></> : undefined,
  };
  const active = Object.entries(label).filter(([, v]) => v) as [keyof TourFilters, React.ReactNode][];
  if (!active.length) return null;

  return (
    <ul className="mt-4 flex flex-wrap items-center gap-2">
      {active.map(([key, text]) => (
        <li key={key}>
          <Link href={toursHref(filters, { [key]: undefined })} scroll={false} aria-label={`Remove filter ${typeof text === "string" ? text : key === "maxPrice" ? "max price" : key}`}
            className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700 transition hover:bg-brand-100">
            {text} <X className="size-3.5" />
          </Link>
        </li>
      ))}
      {active.length > 1 && (
        <li>
          <Link href={toursHref(filters, Object.fromEntries(active.map(([k]) => [k, undefined])))} scroll={false}
            className="px-2 text-sm font-semibold text-ink/55 hover:text-ink">
            Clear
          </Link>
        </li>
      )}
    </ul>
  );
}

function PlanTripBanner({ country }: { country?: string }) {
  const photo = photos.tea;
  return (
    <div className="relative isolate mt-12 overflow-hidden rounded-card bg-brand-900 text-white">
      <Image src={photo.src} alt="" fill placeholder="blur" sizes="(min-width: 1280px) 1216px, 100vw" className="-z-10 object-cover opacity-35" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/90 via-brand-950/70 to-brand-950/30" />
      <div className="flex flex-col items-start gap-6 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <div className="flex gap-4">
          <span className="hidden size-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-gold-300 sm:flex"><Route className="size-6" /></span>
          <div>
            <p className="text-2xl font-bold">Want more than a day trip?</p>
            <p className="mt-1 max-w-lg text-white/75">
              Tell us your dates and what you love. We&apos;ll plan a private multi-day trip around you, for free.
            </p>
          </div>
        </div>
        <Link href={country ? `/plan-trip?country=${country}` : "/plan-trip"} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-coral-500 px-6 py-3 font-semibold transition hover:bg-coral-600">
          Plan my trip <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div className="relative mx-auto -mt-12 max-w-7xl px-4 pb-24 sm:px-8">
      <div className="h-[148px] animate-pulse rounded-3xl bg-white shadow-lg lg:h-[68px] lg:rounded-full" />
      <div className="mt-5 flex gap-2">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-9 w-24 animate-pulse rounded-full bg-white" />)}
      </div>
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => <TourCardSkeleton key={i} />)}
      </div>
    </div>
  );
}
