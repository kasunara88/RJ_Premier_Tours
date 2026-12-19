import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, ChevronRight, MapPin, type LucideIcon } from "lucide-react";
import type { Photo } from "@/config/photos";
import { imageUrl } from "@/components/tour-image";
import { TourCard } from "@/components/tour-card";
import { WhatsAppButton } from "@/components/whatsapp";
import type { TourCardData } from "@/lib/tours";

/* Shared building blocks for the destination and experience guide pages. */

export type PlacePhoto = { src: Photo["src"] | string; alt: string; credit?: string; url?: string };

/** Uploaded hero photo (R2) if there is one, otherwise the stand-in stock photo. */
export function pickPhoto(heroKey: string | null, name: string, stock?: Photo): PlacePhoto | null {
  const uploaded = heroKey ? imageUrl(heroKey) : null;
  if (uploaded) return { src: uploaded, alt: name };
  return stock ?? null;
}

function Photo({ photo, sizes, priority, className }: { photo: PlacePhoto | null; sizes: string; priority?: boolean; className?: string }) {
  if (!photo) {
    return <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-brand-500 via-brand-700 to-brand-900" />;
  }
  const isStatic = typeof photo.src !== "string";
  return (
    <Image
      src={photo.src}
      alt={photo.alt}
      fill
      priority={priority}
      sizes={sizes}
      placeholder={isStatic ? "blur" : "empty"}
      className={className ?? "object-cover"}
    />
  );
}

export type Crumb = { name: string; href: string };

/** Full-width photo header with breadcrumbs. */
export function PlaceHero({
  photo,
  crumbs,
  eyebrow,
  title,
  tagline,
  children,
}: {
  photo: PlacePhoto | null;
  crumbs: Crumb[];
  eyebrow?: string;
  title: string;
  tagline?: string | null;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate flex min-h-[460px] items-end overflow-hidden bg-brand-950 text-white sm:min-h-[540px]">
      <Photo photo={photo} sizes="100vw" priority className="-z-10 object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950/90 via-brand-950/35 to-brand-950/20" />

      <div className="mx-auto w-full max-w-7xl px-5 pb-14 pt-24 sm:px-8">
        <Breadcrumbs crumbs={crumbs} />
        {eyebrow && (
          <p className="animate-fade-up mt-6 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-sm font-medium backdrop-blur">
            <MapPin className="size-4 text-gold-300" /> {eyebrow}
          </p>
        )}
        <h1 className="animate-fade-up mt-4 text-5xl leading-[1.05] sm:text-7xl [animation-delay:80ms]">{title}</h1>
        {tagline && (
          <p className="animate-fade-up mt-4 max-w-2xl font-serif text-xl italic text-white/90 sm:text-2xl [animation-delay:160ms]">
            {tagline}
          </p>
        )}
        {children}
      </div>

      {photo?.credit && photo.url && (
        <a href={photo.url} target="_blank" rel="noopener noreferrer"
          className="absolute bottom-3 right-4 text-[11px] text-white/55 hover:text-white sm:right-8">
          Photo: {photo.credit} / Unsplash
        </a>
      )}
    </section>
  );
}

export function Breadcrumbs({ crumbs, light = true }: { crumbs: Crumb[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={`flex flex-wrap items-center gap-1 text-sm ${light ? "text-white/75" : "text-ink/50"}`}>
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <li key={c.href} className="flex items-center gap-1">
              {last ? (
                <span aria-current="page" className={light ? "text-white" : "text-ink"}>{c.name}</span>
              ) : (
                <>
                  <Link href={c.href} className={light ? "hover:text-white" : "hover:text-brand-700"}>{c.name}</Link>
                  <ChevronRight aria-hidden className="size-4" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Intro paragraphs on the left, quick facts card on the right. */
export function IntroWithFacts({
  paragraphs,
  facts,
}: {
  paragraphs: string[];
  facts: { icon: LucideIcon; label: string; text: string | null }[];
}) {
  const shown = facts.filter((f) => f.text);
  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
      <div data-reveal className="space-y-5 text-lg leading-relaxed text-ink/75">
        {paragraphs.map((p, i) => (
          <p key={i} className={i === 0 ? "text-xl text-ink/85" : ""}>{p}</p>
        ))}
      </div>
      {shown.length > 0 && (
        <aside data-reveal aria-label="Quick facts" className="h-fit rounded-card bg-white p-6 shadow-sm ring-1 ring-ink/5">
          <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-700">Good to know</h2>
          <dl className="mt-5 space-y-5">
            {shown.map(({ icon: Icon, label, text }) => (
              <div key={label} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <Icon className="size-5" />
                </span>
                <div>
                  <dt className="font-semibold text-brand-900">{label}</dt>
                  <dd className="mt-0.5 text-ink/70">{text}</dd>
                </div>
              </div>
            ))}
          </dl>
        </aside>
      )}
    </div>
  );
}

export function Highlights({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="highlights-heading" className="mt-16">
      <h2 id="highlights-heading" data-reveal className="text-2xl text-brand-900 sm:text-3xl">{title}</h2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((h, i) => (
          <li key={h} data-reveal style={{ "--reveal-delay": `${i * 50}ms` } as React.CSSProperties}
            className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-palm-600/10 text-palm-600">
              <Check className="size-4" />
            </span>
            <span className="text-ink/80">{h}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The tours for a place, or a friendly "ask us" panel when there are none yet. */
export function PlaceTours({
  title,
  tours,
  placeName,
  browseHref,
}: {
  title: string;
  tours: TourCardData[];
  placeName: string;
  browseHref: string;
}) {
  return (
    <section aria-labelledby="tours-heading" className="mt-20">
      <div data-reveal className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="tours-heading" className="text-2xl text-brand-900 sm:text-3xl">{title}</h2>
        {tours.length > 0 && (
          <Link href={browseHref} className="text-sm font-semibold text-brand-700 hover:text-brand-500">
            Filter by date and group size →
          </Link>
        )}
      </div>
      {tours.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((t, i) => (
            <div key={t.id} data-reveal style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties} className="flex [&>a]:flex-1">
              <TourCard tour={t} />
            </div>
          ))}
        </div>
      ) : (
        <div data-reveal className="mt-8 rounded-card bg-white p-8 text-center shadow-sm ring-1 ring-ink/5">
          <p className="text-lg font-semibold text-brand-900">No set tours for {placeName} yet</p>
          <p className="mx-auto mt-2 max-w-md text-ink/65">
            We can still plan a private trip here for you. Tell us your dates and we&apos;ll put together an itinerary.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link href={`/plan-trip?place=${encodeURIComponent(placeName)}`}
              className="rounded-full bg-coral-500 px-6 py-3 font-semibold text-white transition hover:bg-coral-600">
              Plan a {placeName} trip
            </Link>
            <WhatsAppButton
              variant="outline"
              className="rounded-full! px-6! py-3!"
              label="Ask on WhatsApp"
              message={`Hi RJ Global Travels! I'd like help planning a trip to ${placeName}.`}
            />
          </div>
        </div>
      )}
    </section>
  );
}

/** A photo card linking to a destination or experience page. */
export function PlaceCard({
  href,
  name,
  tagline,
  tourCount,
  photo,
  eyebrow,
  index = 0,
  tall = false,
}: {
  href: string;
  name: string;
  tagline?: string | null;
  tourCount: number;
  photo: PlacePhoto | null;
  eyebrow?: string | null;
  index?: number;
  tall?: boolean;
}) {
  return (
    <Link
      href={href}
      data-reveal
      style={{ "--reveal-delay": `${index * 70}ms` } as React.CSSProperties}
      className={`group relative block overflow-hidden rounded-card bg-brand-900 ${tall ? "aspect-[4/5]" : "aspect-[4/3]"}`}
    >
      <Photo photo={photo} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="object-cover transition duration-700 group-hover:scale-105" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/20 to-transparent" />
      {eyebrow && (
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-brand-700 backdrop-blur">
          {eyebrow}
        </span>
      )}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
        <div className="min-w-0">
          <h3 className="text-2xl">{name}</h3>
          {tagline && <p className="mt-1 line-clamp-2 text-sm text-white/80">{tagline}</p>}
          <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-gold-300">
            {tourCount > 0 ? `${tourCount} ${tourCount === 1 ? "tour" : "tours"}` : "Private trips on request"}
          </p>
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur transition group-hover:bg-white group-hover:text-brand-900">
          <ArrowUpRight className="size-5" />
        </span>
      </div>
    </Link>
  );
}

/** Simple page header for the index pages. */
export function IndexHeader({ eyebrow, title, text }: { eyebrow: string; title: React.ReactNode; text: string }) {
  return (
    <header className="mx-auto max-w-7xl px-5 pb-10 pt-14 sm:px-8 sm:pt-20">
      <p className="animate-fade-up text-sm font-semibold uppercase tracking-[0.18em] text-gold-700">{eyebrow}</p>
      <h1 className="animate-fade-up mt-3 max-w-3xl text-4xl text-brand-900 sm:text-6xl [animation-delay:80ms]">{title}</h1>
      <p className="animate-fade-up mt-5 max-w-2xl text-lg text-ink/65 [animation-delay:160ms]">{text}</p>
    </header>
  );
}

/** Structured data so search engines understand the page and its breadcrumbs. */
export function PlaceJsonLd({ data, crumbs }: { data: Record<string, unknown>; crumbs: Crumb[] }) {
  const site = process.env.AUTH_URL?.replace(/\/$/, "") ?? "";
  const json = [
    { "@context": "https://schema.org", ...data },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${site}${c.href}` })),
    },
  ];
  return (
    <script
      type="application/ld+json"
      // Escape "<" so text can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }}
    />
  );
}

/** Shown while a guide page loads. */
export function PlaceSkeleton() {
  return (
    <>
      <div className="h-[460px] animate-pulse bg-brand-900/80 sm:h-[540px]" />
      <div className="mx-auto max-w-7xl space-y-4 px-5 py-16 sm:px-8">
        <div className="h-6 w-2/3 animate-pulse rounded bg-brand-50" />
        <div className="h-6 w-1/2 animate-pulse rounded bg-brand-50" />
        <div className="h-6 w-3/5 animate-pulse rounded bg-brand-50" />
      </div>
    </>
  );
}
