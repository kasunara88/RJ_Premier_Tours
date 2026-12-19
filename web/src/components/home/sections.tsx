import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, HandCoins, MessageCircle, ShieldCheck } from "lucide-react";
import { destinationPhotos, experiencePhotos, photos, type Photo } from "@/config/photos";
import { WhatsAppButton } from "@/components/whatsapp";
import { countries, isCountryCode } from "@/config/countries";
import { countryPages } from "@/config/country-pages";

type Named = { slug: string; name: string };

/** Small heading block shared by every home section. */
export function SectionHeading({
  eyebrow,
  title,
  text,
  action,
  id,
}: {
  eyebrow: string;
  title: React.ReactNode;
  text?: string;
  action?: { href: string; label: string };
  id?: string;
}) {
  return (
    <div data-reveal className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-700">{eyebrow}</p>
        <h2 id={id} className="mt-3 text-3xl text-brand-900 sm:text-4xl lg:text-5xl">{title}</h2>
        {text && <p className="mt-4 text-lg text-ink/65">{text}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="group inline-flex items-center gap-2 rounded-full border border-brand-700/20 px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:border-brand-700 hover:bg-brand-700 hover:text-white"
        >
          {action.label} <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

/** Photo tiles for each destination with tours, in a bento grid. */
export function Destinations({ destinations, title, text, href }: { destinations: Named[]; title: string; text: string; href: string }) {
  const tiles = destinations
    .map((d) => ({ ...d, photo: destinationPhotos[d.slug] }))
    .filter((d): d is Named & { photo: Photo } => Boolean(d.photo));
  if (!tiles.length) return null;

  // First tile is large; the rest fill the 4-column grid around it with no gaps.
  const big = "sm:col-span-2 sm:row-span-2";
  const wide = "sm:col-span-2";
  const layouts: Record<number, string[]> = {
    1: ["sm:col-span-4 sm:row-span-2"],
    2: [big, big],
    3: [big, wide, wide],
    4: [big, "", "", wide],
  };
  const span = layouts[tiles.length] ?? [big];

  return (
    <section id="destinations" aria-labelledby="destinations-heading" className="scroll-mt-20 py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="destinations-heading"
          eyebrow="Where to go"
          title={title}
          text={text}
          action={{ href, label: "All destinations" }}
        />
        <div className="mt-12 grid auto-rows-[220px] gap-4 sm:grid-cols-4 lg:auto-rows-[250px]">
          {tiles.map((d, i) => (
            <Link
              key={d.slug}
              href={`/destinations/${d.slug}`}
              data-reveal
              style={{ "--reveal-delay": `${i * 70}ms` } as React.CSSProperties}
              className={`group relative overflow-hidden rounded-card bg-brand-900 ${span[i] ?? ""}`}
            >
              <Image
                src={d.photo.src}
                alt={d.photo.alt}
                fill
                placeholder="blur"
                sizes={i === 0 ? "(min-width: 640px) 50vw, 100vw" : "(min-width: 640px) 25vw, 100vw"}
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-950/80 via-brand-950/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                <div>
                  <h3 className={i === 0 ? "text-3xl" : "text-xl"}>{d.name}</h3>
                  <p className="mt-0.5 text-sm text-white/75">Explore</p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-full bg-white/15 backdrop-blur transition group-hover:bg-white group-hover:text-brand-900">
                  <ArrowUpRight className="size-5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Tall portrait cards per kind of experience. Scrolls sideways on phones. */
export function Experiences({ categories }: { categories: Named[] }) {
  const cards = categories
    .map((c) => ({ ...c, photo: experiencePhotos[c.slug] }))
    .filter((c): c is Named & { photo: Photo } => Boolean(c.photo));
  if (!cards.length) return null;

  return (
    <section id="experiences" aria-labelledby="experiences-heading" className="scroll-mt-20 bg-sand-100 py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="experiences-heading"
          eyebrow="Ways to travel"
          title="Find your kind of adventure"
          text="Leopards at dawn, temples at dusk, or a hammock by the sea — pick the trip that feels like you."
          action={{ href: "/experiences", label: "All experiences" }}
        />
      </div>
      <div className="mx-auto mt-12 flex max-w-7xl snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 sm:scroll-px-8 [scrollbar-width:none] sm:px-8 lg:overflow-visible">
        {cards.map((c, i) => (
          <Link
            key={c.slug}
            href={`/experiences/${c.slug}`}
            data-reveal
            style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties}
            className="group relative aspect-[3/4] w-[72%] shrink-0 snap-start overflow-hidden rounded-card bg-brand-900 sm:w-[42%] lg:aspect-[4/5] lg:w-auto lg:flex-1"
          >
            <Image
              src={c.photo.src}
              alt={c.photo.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 25vw, 70vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-950/85 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <h3 className="text-xl">{c.name}</h3>
              <p className="mt-1 flex items-center gap-1 text-sm text-white/75 transition group-hover:text-white">
                Browse <ArrowRight className="size-4 transition group-hover:translate-x-1" />
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

const promises = [
  { icon: BadgeCheck, title: "RJ Verified", text: "Every tour is hand-checked by our local team before it goes live." },
  { icon: HandCoins, title: "Pay nothing now", text: "Reserve your seats, then confirm with us on WhatsApp. No card needed." },
  { icon: ShieldCheck, title: "Free cancellation", text: "Plans change. Cancel in time and you pay nothing at all." },
  { icon: MessageCircle, title: "Real people, 24/7", text: "A local on WhatsApp before, during and after your trip." },
];

/** Why book with us: photo on one side, promises on the other. */
export function WhyUs({ photo = photos.elephant }: { photo?: Photo }) {
  return (
    <section aria-labelledby="why-heading" className="py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <div data-reveal className="relative aspect-[4/3] overflow-hidden rounded-card shadow-2xl shadow-brand-900/15 lg:aspect-[5/6]">
          <Image src={photo.src} alt={photo.alt} fill placeholder="blur" sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          <div className="absolute bottom-4 left-4 hidden max-w-xs rounded-2xl bg-white/90 p-4 shadow-lg backdrop-blur sm:block">
            <p className="text-sm font-semibold text-brand-900">“You don&apos;t book with an app. You book with us.”</p>
            <p className="mt-1 text-xs text-ink/60">The RJ Global Travels promise</p>
          </div>
        </div>

        <div>
          <SectionHeading
            id="why-heading"
            eyebrow="Why RJ Global Travels"
            title={<>Booking that feels <span className="font-serif font-medium italic text-coral-500">personal</span></>}
            text="Big booking sites list thousands of tours and leave you on your own. We list fewer, check every one, and stay with you the whole way."
          />
          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {promises.map(({ icon: Icon, title, text }, i) => (
              <li key={title} data-reveal style={{ "--reveal-delay": `${i * 70}ms` } as React.CSSProperties}>
                <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-4 text-lg text-brand-900">{title}</h3>
                <p className="mt-1 text-ink/65">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Closing banner: talk to a person. */
export function PlanYourTrip({ country: code }: { country?: string }) {
  const country = isCountryCode(code) ? countries[code] : null;
  const photo = country ? countryPages[country.code].planPhoto : photos.tea;
  return (
    <section className="px-5 pb-24 sm:px-8">
      <div data-reveal className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-brand-900 px-6 py-20 text-center text-white sm:px-12">
        <Image src={photo.src} alt="" fill placeholder="blur" sizes="(min-width: 1280px) 1280px, 100vw" className="-z-10 object-cover opacity-40" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-900/40 to-brand-950/90" />
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-300">Not sure where to start?</p>
        <h2 className="mx-auto mt-4 max-w-2xl text-3xl sm:text-5xl">
          Tell us your dates. <span className="font-serif font-medium italic text-gold-300">We&apos;ll plan the rest.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-white/80">
          Answer a few quick questions and a local planner will send you a free, no-pressure itinerary built around you.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href={country ? `/plan-trip?country=${country.code}` : "/plan-trip"} className="inline-flex items-center gap-2 rounded-full bg-coral-500 px-7 py-3.5 font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-coral-600">
            Plan my trip <ArrowRight className="size-4" />
          </Link>
          <WhatsAppButton country={country?.code} message={`Hi RJ Global Travels! I'd like help planning a trip${country ? ` to ${country.name}` : ""}.`} label="Chat on WhatsApp" variant="outline" className="rounded-full! px-6! py-3! text-white! ring-white/40! hover:bg-white/10!" />
        </div>
      </div>
    </section>
  );
}
