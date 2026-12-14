import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck, Check, ChevronRight, Clock, Globe, MapPin, ShieldCheck, Star, Users, X,
} from "lucide-react";
import { WhatsAppButton } from "@/components/whatsapp";
import { tourEnquiry, whatsappEnabled } from "@/lib/whatsapp";
import { BookingPanel } from "@/components/booking-panel";
import { TourImage } from "@/components/tour-image";
import { formatDuration, formatPrice } from "@/lib/format";
import { getDepartures, getTour, type TourDetail } from "@/lib/tours";

const LANGUAGE_NAMES = new Intl.DisplayNames(["en"], { type: "language" });

export async function generateMetadata({ params }: PageProps<"/tours/[slug]">): Promise<Metadata> {
  const tour = await getTour((await params).slug);
  if (!tour) return { title: "Tour not found" };
  return {
    title: tour.title,
    description: tour.summary,
    openGraph: { title: tour.title, description: tour.summary, type: "website" },
  };
}

export default function TourPage({ params }: PageProps<"/tours/[slug]">) {
  return (
    <main className="flex-1">
      <Suspense fallback={<TourSkeleton />}>
        <TourContent params={params} />
      </Suspense>
    </main>
  );
}

async function TourContent({ params }: { params: PageProps<"/tours/[slug]">["params"] }) {
  const tour = await getTour((await params).slug);
  if (!tour) notFound();

  return (
    <>
      <TourJsonLd tour={tour} />
      <div className="mx-auto max-w-6xl px-6 pt-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-ink/50">
          <Link href="/tours" className="hover:text-brand-700">Tours</Link>
          <ChevronRight className="size-4" />
          <Link href={`/destinations/${tour.destination.slug}`} className="hover:text-brand-700">{tour.destination.name}</Link>
        </nav>

        <h1 className="font-display mt-3 text-3xl leading-tight text-ink sm:text-4xl">{tour.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink/70">
          {tour.isVerified && (
            <span className="flex items-center gap-1 font-semibold text-brand-700">
              <BadgeCheck className="size-4 text-gold-500" /> RJ Verified
            </span>
          )}
          {tour.ratingCount > 0 ? (
            <a href="#reviews" className="flex items-center gap-1 hover:text-brand-700">
              <Star className="size-4 fill-gold-500 text-gold-500" /> {tour.ratingAvg.toFixed(1)} ({tour.ratingCount} reviews)
            </a>
          ) : (
            <span className="text-palm-600">New tour</span>
          )}
          <span className="flex items-center gap-1"><MapPin className="size-4" /> {tour.destination.name}</span>
        </div>

        <Gallery tour={tour} />
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-10 lg:grid-cols-[1fr_380px]">
        <article className="min-w-0 space-y-10">
          <ul className="grid grid-cols-2 gap-4 rounded-card bg-white p-5 shadow-sm sm:grid-cols-4">
            <Fact icon={Clock} label="Duration" value={formatDuration(tour.durationMinutes)} />
            <Fact icon={Users} label="Group size" value={`Max ${tour.maxGroupSize}`} />
            <Fact icon={Globe} label="Languages" value={tour.languages.map((l) => LANGUAGE_NAMES.of(l) ?? l).join(", ")} />
            <Fact icon={ShieldCheck} label="Cancellation" value={`Free up to ${tour.freeCancelHours}h`} />
          </ul>

          <Section title="About this tour">
            <p className="leading-relaxed text-ink/80">{tour.description}</p>
            {tour.highlights.length > 0 && (
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {tour.highlights.map((h) => (
                  <li key={h} className="flex gap-2"><Star className="mt-0.5 size-4 shrink-0 text-gold-500" /> {h}</li>
                ))}
              </ul>
            )}
          </Section>

          {tour.itinerary.length > 0 && (
            <Section title="Itinerary">
              <ol className="relative border-l-2 border-brand-100 pl-6">
                {tour.itinerary.map((s, i) => (
                  <li key={s.id} className="relative pb-6 last:pb-0">
                    <span className="absolute -left-[33px] flex size-4 items-center justify-center rounded-full bg-brand-700 ring-4 ring-sand-50">
                      <span className="sr-only">Stop {i + 1}</span>
                    </span>
                    <p className="font-semibold">{s.title}</p>
                    {s.durationMin && <p className="text-sm text-ink/50">{formatDuration(s.durationMin)}</p>}
                    {s.description && <p className="mt-1 text-ink/70">{s.description}</p>}
                  </li>
                ))}
              </ol>
            </Section>
          )}

          <Section title="What's included">
            <div className="grid gap-6 sm:grid-cols-2">
              <ul className="space-y-2">
                {tour.included.map((i) => (
                  <li key={i} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-palm-600" /> {i}</li>
                ))}
              </ul>
              <ul className="space-y-2">
                {tour.excluded.map((i) => (
                  <li key={i} className="flex gap-2 text-ink/60"><X className="mt-0.5 size-4 shrink-0 text-coral-600" /> {i}</li>
                ))}
              </ul>
            </div>
          </Section>

          {tour.meetingPoint && (
            <Section title="Meeting point">
              <p className="flex gap-2 text-ink/80"><MapPin className="mt-0.5 size-4 shrink-0 text-brand-500" /> {tour.meetingPoint}</p>
            </Section>
          )}

          <Section title="Reviews" id="reviews">
            {tour.reviews.length > 0 ? (
              <ul className="space-y-4">
                {tour.reviews.map((r) => (
                  <li key={r.id} className="rounded-card bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-1" aria-label={`${r.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} className={`size-4 ${i < r.rating ? "fill-gold-500 text-gold-500" : "text-brand-100"}`} />
                      ))}
                    </div>
                    {r.title && <p className="mt-2 font-semibold">{r.title}</p>}
                    <p className="mt-1 text-ink/80">{r.body}</p>
                    <p className="mt-3 text-sm text-ink/50">{r.user.name ?? "Verified traveller"}{r.user.country && ` · ${r.user.country}`}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-card bg-white p-5 text-ink/60 shadow-sm">
                No reviews yet. Only travellers who booked this tour can leave one, so every review is genuine.
              </p>
            )}
          </Section>

          {whatsappEnabled && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-brand-700 p-6 text-white">
              <div>
                <p className="font-display text-xl">Questions before you book?</p>
                <p className="text-white/75">Chat with a real person on our local team, any time.</p>
              </div>
              <WhatsAppButton message={tourEnquiry(tour.title)} variant="light" />
            </div>
          )}

          <p className="text-sm text-ink/50">Operated by {tour.vendor.name}</p>
        </article>

        <aside id="book" aria-label="Book this tour" className="scroll-mt-24 outline-none">
          <div className="lg:sticky lg:top-24">
            <Suspense fallback={<div className="h-[560px] animate-pulse rounded-card bg-white" />}>
              <LiveBookingPanel tour={tour} />
            </Suspense>
          </div>
        </aside>
      </div>

      {/* Mobile: keep the price and booking button in reach */}
      <div className="sticky bottom-0 z-10 flex items-center justify-between border-t border-brand-100 bg-white px-6 py-3 lg:hidden">
        <p className="text-sm text-ink/60">
          from <span className="text-lg font-semibold text-brand-700">{formatPrice(tour.basePrice, tour.currency)}</span>
        </p>
        <a href="#book" className="rounded-lg bg-coral-500 px-5 py-2.5 font-semibold text-white">Check availability</a>
      </div>
    </>
  );
}

/** Availability is read live on every request; tour content above is cached. */
async function LiveBookingPanel({ tour }: { tour: TourDetail }) {
  const departures = await getDepartures(tour.id);
  return (
    <BookingPanel
      departures={departures}
      tour={{
        slug: tour.slug,
        title: tour.title,
        currency: tour.currency,
        basePrice: tour.basePrice,
        childPrice: tour.childPrice,
        depositPercent: tour.depositPercent,
        freeCancelHours: tour.freeCancelHours,
        timezone: tour.timezone,
        maxGroupSize: tour.maxGroupSize,
        extras: tour.extras,
      }}
    />
  );
}

function Gallery({ tour }: { tour: TourDetail }) {
  const [main, ...rest] = tour.images;
  const icon = tour.categories[0]?.icon;
  if (rest.length === 0) {
    // One photo (or none yet): a single wide banner instead of a half-empty grid.
    return (
      <div className="relative mt-6 h-64 overflow-hidden rounded-card sm:h-80">
        <TourImage image={main ?? null} slug={tour.slug} icon={icon} title={tour.title} priority sizes="(min-width: 1152px) 1152px, 100vw" />
      </div>
    );
  }
  return (
    <div className="mt-6 grid h-72 gap-2 overflow-hidden rounded-card sm:h-96 sm:grid-cols-4 sm:grid-rows-2">
      <div className="relative sm:col-span-2 sm:row-span-2">
        <TourImage image={main ?? null} slug={tour.slug} icon={icon} title={tour.title} priority sizes="(min-width: 640px) 50vw, 100vw" />
      </div>
      {rest.slice(0, 4).map((img) => (
        <div key={img.key} className="relative hidden sm:block">
          <TourImage image={img} title={tour.title} sizes="25vw" />
        </div>
      ))}
    </div>
  );
}

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6">
      <h2 className="font-display mb-4 text-2xl text-brand-700">{title}</h2>
      {children}
    </section>
  );
}

function Fact({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <li className="flex gap-3">
      <Icon className="mt-0.5 size-5 shrink-0 text-brand-500" />
      <div>
        <p className="text-xs text-ink/50">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </li>
  );
}

/** Structured data so search engines can show price and rating. */
function TourJsonLd({ tour }: { tour: TourDetail }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.summary,
    touristType: tour.categories.map((c) => c.name),
    offers: { "@type": "Offer", price: tour.basePrice, priceCurrency: tour.currency, availability: "https://schema.org/InStock" },
    provider: { "@type": "Organization", name: tour.vendor.name },
    ...(tour.ratingCount > 0 && {
      aggregateRating: { "@type": "AggregateRating", ratingValue: tour.ratingAvg, reviewCount: tour.ratingCount },
    }),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

function TourSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-6 pt-6">
      <div className="h-4 w-40 animate-pulse rounded bg-brand-50" />
      <div className="mt-4 h-10 w-2/3 animate-pulse rounded bg-brand-50" />
      <div className="mt-6 h-72 animate-pulse rounded-card bg-brand-50 sm:h-96" />
    </div>
  );
}
