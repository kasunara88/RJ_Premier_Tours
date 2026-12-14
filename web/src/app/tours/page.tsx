import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Compass, X } from "lucide-react";
import { TourCard, TourCardSkeleton } from "@/components/tour-card";
import { SortSelect, TourFiltersForm } from "@/components/tour-filters";
import { WhatsAppButton } from "@/components/whatsapp";
import { DURATIONS, SORTS, getFilterOptions, listTours, parseTourFilters, type TourFilters } from "@/lib/tours";

export const metadata: Metadata = {
  title: "Tours & experiences",
  description: "Browse hand-checked tours with transparent prices, free cancellation and live availability.",
};

const durationLabels = Object.fromEntries(Object.entries(DURATIONS).map(([k, v]) => [k, v.label]));

export default function ToursPage({ searchParams }: PageProps<"/tours">) {
  return (
    <main className="flex-1">
      <section className="bg-brand-700 text-white">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <h1 className="font-display text-4xl">Tours & experiences</h1>
          <p className="mt-2 max-w-xl text-white/75">
            Every tour is hand-checked by our team. The price you see is the price you pay.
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

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[280px_1fr]">
      <aside>
        <details className="group rounded-card bg-white p-5 shadow-sm lg:sticky lg:top-6" open>
          <summary className="cursor-pointer list-none font-display text-xl text-brand-700 lg:pointer-events-none">
            Filters <span className="text-sm font-sans text-ink/50 lg:hidden">(tap to show/hide)</span>
          </summary>
          <div className="mt-5">
            <TourFiltersForm filters={filters} options={{ ...options, durations: durationLabels, sorts: SORTS }} />
          </div>
        </details>
      </aside>

      <section aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-ink/70">
            <span className="font-semibold text-ink">{tours.length}</span> {tours.length === 1 ? "tour" : "tours"} found
          </p>
          <SortSelect filters={filters} sorts={SORTS} />
        </div>

        <ActiveFilters filters={filters} options={options} />

        {tours.length > 0 ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {tours.map((t, i) => (
              <TourCard key={t.id} tour={t} priority={i < 3} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-card bg-white p-10 text-center shadow-sm">
            <Compass className="mx-auto size-12 text-brand-100" />
            <h2 className="font-display mt-4 text-2xl text-brand-700">No tours match those filters</h2>
            <p className="mt-2 text-ink/60">Try another date, fewer filters, or ask us on WhatsApp for a custom trip.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/tours" className="inline-block rounded-lg bg-coral-500 px-5 py-2.5 font-semibold text-white hover:bg-coral-600">
                Show all tours
              </Link>
              <WhatsAppButton
                variant="outline"
                label="Plan a custom trip"
                message={`Hi RJ Premier Tours! I couldn't find a tour that fits${filters.date ? ` on ${filters.date}` : ""}${filters.guests ? ` for ${filters.guests} guests` : ""}. Can you plan a custom trip for me?`}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function ActiveFilters({ filters, options }: {
  filters: TourFilters;
  options: Awaited<ReturnType<typeof getFilterOptions>>;
}) {
  const label: Partial<Record<keyof TourFilters, string>> = {
    q: filters.q && `“${filters.q}”`,
    destination: options.destinations.find((d) => d.slug === filters.destination)?.name,
    category: options.categories.find((c) => c.slug === filters.category)?.name,
    duration: filters.duration && DURATIONS[filters.duration].label,
    maxPrice: filters.maxPrice ? `Up to $${filters.maxPrice}` : undefined,
    date: filters.date &&
      new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(
        new Date(`${filters.date}T00:00:00Z`),
      ),
    guests: filters.guests ? `${filters.guests} guests` : undefined,
  };
  const active = Object.entries(label).filter(([, v]) => v) as [keyof TourFilters, string][];
  if (!active.length) return null;

  const hrefWithout = (key: keyof TourFilters) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(filters)) {
      if (k !== key && v !== undefined && !(k === "sort" && v === "recommended")) params.set(k, String(v));
    }
    const qs = params.toString();
    return qs ? `/tours?${qs}` : "/tours";
  };

  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {active.map(([key, text]) => (
        <li key={key}>
          <Link
            href={hrefWithout(key)}
            className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-700 hover:bg-brand-100"
            aria-label={`Remove filter ${text}`}
          >
            {text} <X className="size-3.5" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[280px_1fr]">
      <div className="hidden h-[520px] animate-pulse rounded-card bg-white lg:block" />
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => <TourCardSkeleton key={i} />)}
      </div>
    </div>
  );
}
