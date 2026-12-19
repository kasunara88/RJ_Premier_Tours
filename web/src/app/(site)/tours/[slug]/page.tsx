import type { Metadata } from "next";
import { Suspense, ViewTransition } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck, Check, ChevronRight, Clock, Globe, MapPin, ShieldCheck, Star, Users, X,
} from "lucide-react";
import { WhatsAppButton } from "@/components/whatsapp";
import { tourEnquiry, whatsappEnabled } from "@/lib/whatsapp";
import { RememberCountry } from "@/components/country";
import { TourEnquiry } from "@/components/tour-enquiry";
import { TourBooking } from "@/components/tour-booking";
import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { TourImage } from "@/components/tour-image";
import { GoodToKnow } from "@/components/good-to-know";
import { formatDuration, isOnRequest } from "@/lib/format";
import { getCountry } from "@/config/countries";
import { getDepartures, getTour, type TourDetail } from "@/lib/tours";

const LANGUAGE_NAMES = new Intl.DisplayNames(["en"], { type: "language" });
const REVIEW_MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "Asia/Colombo" });

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} aria-hidden className={`size-4 ${i < rating ? "fill-gold-500 text-gold-500" : "text-brand-100"}`} />
      ))}
    </span>
  );
}

export async function generateMetadata({ params }: PageProps<"/tours/[slug]">): Promise<Metadata> {
  const tour = await getTour((await params).slug);
  if (!tour) return { title: "Tour not found" };
  return {
    title: tour.title,
    description: tour.summary,
    openGraph: { title: tour.title, description: tour.summary, type: "website" },
  };
}

/** Pre-build every published tour, so the page (and the photo morph from its card) is ready instantly.
 *  Tours published later still render on their first visit. */
export async function generateStaticParams() {
  const tours = await db.tour.findMany({ where: { status: "PUBLISHED" }, select: { slug: true } });
  return tours.map((t) => ({ slug: t.slug }));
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
      <RememberCountry code={tour.destination.country} />
      <TourHero tour={tour} />

      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-10 lg:grid-cols-[1fr_380px]">
        <article className="min-w-0 space-y-10">
          <ul className="grid grid-cols-2 gap-4 rounded-card bg-white p-5 shadow-sm sm:grid-cols-4">
            <Fact icon={Clock} label="Duration" value={formatDuration(tour.durationMinutes)} />
            <Fact icon={Users} label="Group size" value={isOnRequest(tour) ? "Private" : tour.groupPrices.length ? `Private, up to ${tour.maxGroupSize}` : `Max ${tour.maxGroupSize}`} />
            <Fact icon={Globe} label="Languages" value={tour.languages.map((l) => LANGUAGE_NAMES.of(l) ?? l).join(", ")} />
            {isOnRequest(tour)
              ? <Fact icon={MapPin} label="Country" value={getCountry(tour.destination.country).name} />
              : <Fact icon={ShieldCheck} label="Cancellation" value={`Free up to ${tour.freeCancelHours}h`} />}
          </ul>

          <Section title="About this tour">
            <p className="leading-relaxed whitespace-pre-line text-ink/80">{tour.description}</p>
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

          {tour.included.length > 0 && <Section title="What's included">
            <div className="grid gap-6 sm:grid-cols-2">
              <ul className="space-y-2">
                <li className="text-xs font-semibold uppercase tracking-wider text-ink/45">Included</li>
                {tour.included.map((i) => (
                  <li key={i} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-palm-600" /> {i}</li>
                ))}
              </ul>
              {tour.excluded.length > 0 && <ul className="space-y-2">
                <li className="text-xs font-semibold uppercase tracking-wider text-ink/45">Not included</li>
                {tour.excluded.map((i) => (
                  <li key={i} className="flex gap-2 text-ink/60"><X className="mt-0.5 size-4 shrink-0 text-coral-600" /> {i}</li>
                ))}
              </ul>}
            </div>
          </Section>}

          <Section title="Good to know" id="good-to-know">
            <GoodToKnow tour={tour} />
          </Section>

          <Section title="Reviews" id="reviews">
            {tour.reviews.length > 0 ? (
              <>
                <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-card bg-white p-5 shadow-sm">
                  <span className="text-4xl font-bold text-brand-900">{tour.ratingAvg.toFixed(1)}</span>
                  <div>
                    <Stars rating={Math.round(tour.ratingAvg)} />
                    <p className="text-sm text-ink/60">
                      {tour.ratingCount} verified review{tour.ratingCount === 1 ? "" : "s"} · only guests who booked can review
                    </p>
                  </div>
                </div>
                <ul className="space-y-4">
                  {tour.reviews.map((r) => (
                    <li key={r.id} className="rounded-card bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between gap-3">
                        <Stars rating={r.rating} />
                        <span className="text-xs text-ink/45">{REVIEW_MONTH.format(r.createdAt)}</span>
                      </div>
                      {r.title && <p className="mt-2 font-semibold">{r.title}</p>}
                      <p className="mt-1 whitespace-pre-line text-ink/80">{r.body}</p>
                      <p className="mt-3 flex items-center gap-1.5 text-sm text-ink/55">
                        <BadgeCheck className="size-4 text-palm-600" /> {r.authorName}
                        {r.country && ` · ${r.country}`} · verified booking
                      </p>
                    </li>
                  ))}
                </ul>
              </>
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
              <WhatsAppButton country={tour.destination.country} message={tourEnquiry(tour.title)} variant="light" />
            </div>
          )}

          <p className="text-sm text-ink/50">Operated by {tour.vendor.name}</p>
        </article>

        <aside id="book" aria-label="Book this tour" className="scroll-mt-24 outline-none">
          <div className="lg:sticky lg:top-24">
            {isOnRequest(tour) ? (
              <TourEnquiry title={tour.title} country={tour.destination.country} />
            ) : (
              <Suspense fallback={<div className="h-[380px] animate-pulse rounded-card bg-white" />}>
                <LiveBooking tour={tour} />
              </Suspense>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}

/** Availability is read live on every request; tour content above is cached. */
async function LiveBooking({ tour }: { tour: TourDetail }) {
  const [departures, session] = await Promise.all([getDepartures(tour.id), getSession()]);
  return (
    <TourBooking
      departures={departures}
      defaults={{ name: session?.user?.name ?? null, email: session?.user?.email ?? null }}
      tour={{
        slug: tour.slug,
        title: tour.title,
        currency: tour.currency,
        basePrice: tour.basePrice,
        childPrice: tour.childPrice,
        groupPrices: tour.groupPrices,
        depositPercent: tour.depositPercent,
        freeCancelHours: tour.freeCancelHours,
        timezone: tour.timezone,
        country: tour.destination.country,
        maxGroupSize: tour.maxGroupSize,
        extras: tour.extras,
      }}
    />
  );
}

/** Full-width photo header. The photo slowly drifts, and grows here from the tour card (view transition). */
function TourHero({ tour }: { tour: TourDetail }) {
  const [main, ...rest] = tour.images;
  const icon = tour.categories[0]?.icon;
  return (
    <>
      <section className="relative isolate h-[62svh] min-h-[440px] max-h-[640px] overflow-hidden bg-brand-950 text-white">
        <ViewTransition name={`tour-photo-${tour.slug}`} share="morph" default="none">
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 motion-safe:animate-[drift_22s_ease-in-out_infinite_alternate]">
              <TourImage image={main ?? null} slug={tour.slug} icon={icon} title={tour.title} priority sizes="100vw" />
            </div>
          </div>
        </ViewTransition>
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950/95 via-brand-950/35 to-brand-950/10" />

        <div className="mx-auto flex h-full max-w-6xl flex-col justify-end px-6 pb-10 [text-shadow:0_2px_18px_rgb(4_33_42/0.55)] motion-safe:animate-fade-up">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-white/75">
            <Link href="/tours" className="hover:text-white">Tours</Link>
            <ChevronRight className="size-4" />
            <Link href={`/destinations/${tour.destination.slug}`} className="hover:text-white">{tour.destination.name}</Link>
          </nav>
          <h1 className="mt-3 max-w-3xl text-4xl leading-tight sm:text-5xl">{tour.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/85">
            {tour.isVerified && (
              <span className="flex items-center gap-1 font-semibold"><BadgeCheck className="size-4 text-gold-300" /> RJ Verified</span>
            )}
            {tour.ratingCount > 0 ? (
              <a href="#reviews" className="flex items-center gap-1 hover:text-white">
                <Star className="size-4 fill-gold-300 text-gold-300" /> {tour.ratingAvg.toFixed(1)} ({tour.ratingCount} review{tour.ratingCount === 1 ? "" : "s"})
              </a>
            ) : (
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold backdrop-blur">New tour</span>
            )}
            <span className="flex items-center gap-1"><MapPin className="size-4" /> {tour.destination.name}</span>
            <span className="flex items-center gap-1"><Clock className="size-4" /> {formatDuration(tour.durationMinutes)}</span>
          </div>
        </div>
      </section>

      {rest.length > 0 && (
        <div className="mx-auto max-w-6xl px-6">
          <ul className="-mt-6 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none]">
            {rest.slice(0, 6).map((img, i) => (
              <li key={img.key} data-reveal style={{ "--reveal-delay": `${i * 70}ms` } as React.CSSProperties}
                className="relative h-28 w-44 shrink-0 overflow-hidden rounded-2xl shadow-lg ring-4 ring-sand-50 sm:h-32 sm:w-52">
                <TourImage image={img} title={tour.title} sizes="208px" />
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} data-reveal className="scroll-mt-24">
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
    ...(!isOnRequest(tour) && { offers: { "@type": "Offer", price: tour.basePrice, priceCurrency: tour.currency, availability: "https://schema.org/InStock" } }),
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
    <div>
      <div className="h-[62svh] min-h-[440px] max-h-[640px] animate-pulse bg-brand-900" />
      <div className="mx-auto mt-10 grid max-w-6xl gap-10 px-6 lg:grid-cols-[1fr_380px]">
        <div className="h-64 animate-pulse rounded-card bg-white" />
        <div className="h-[380px] animate-pulse rounded-card bg-white" />
      </div>
    </div>
  );
}
