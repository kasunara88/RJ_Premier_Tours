import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Form from "next/form";
import { ArrowRight, Compass, Map, Route, Search } from "lucide-react";
import { WhatsAppButton } from "@/components/whatsapp";
import { photos } from "@/config/photos";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

const LINKS = [
  { href: "/tours", label: "Browse tours", text: "Day trips, safaris and more", icon: Compass },
  { href: "/destinations", label: "Destinations", text: "Where to go in Sri Lanka & Japan", icon: Map },
  { href: "/plan-trip", label: "Plan my trip", text: "A free tailor-made itinerary", icon: Route },
];

/** Shown for unknown addresses and for tours or places that no longer exist. */
export default function NotFound() {
  const photo = photos.stiltFishermen;
  return (
    <main className="relative isolate flex flex-1 items-center overflow-hidden bg-brand-950 text-white">
      <Image src={photo.src} alt="" fill placeholder="blur" sizes="100vw" className="-z-10 object-cover opacity-40" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/95 via-brand-950/75 to-brand-950/40" />

      <div className="mx-auto w-full max-w-6xl px-5 py-16 [text-shadow:0_2px_18px_rgb(4_33_42/0.5)] sm:px-8 sm:py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-300">Error 404</p>
        <h1 className="mt-3 max-w-2xl text-4xl sm:text-6xl">
          This path leads <span className="font-serif font-medium italic text-gold-300">nowhere</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-white/80">
          The page you&apos;re looking for has moved or no longer exists. Let&apos;s get you back on the road.
        </p>

        <Form action="/tours" className="mt-8 flex max-w-xl items-center gap-2 rounded-full bg-white p-1.5 text-ink shadow-2xl [text-shadow:none]">
          <label className="flex min-w-0 flex-1 items-center gap-3 pl-4">
            <Search className="size-5 shrink-0 text-brand-500" />
            <span className="sr-only">Search tours</span>
            <input name="q" placeholder="Search tours: Yala, Ella, safari…" className="w-full bg-transparent py-2 outline-none placeholder:text-ink/40" />
          </label>
          <button className="shrink-0 rounded-full bg-coral-500 px-5 py-2.5 font-semibold text-white transition hover:bg-coral-600">Search</button>
        </Form>

        <ul className="mt-10 grid max-w-4xl gap-3 [text-shadow:none] sm:grid-cols-3">
          {LINKS.map(({ href, label, text, icon: Icon }) => (
            <li key={href}>
              <Link href={href}
                className="group flex h-full items-center gap-3 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur transition hover:bg-white/20">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-gold-300"><Icon className="size-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{label}</span>
                  <span className="block text-sm text-white/70">{text}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-white/60 transition group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-white/75 [text-shadow:none]">
          <span>Still stuck?</span>
          <WhatsAppButton label="Ask us on WhatsApp" className="rounded-full! px-5! py-2.5!" />
          <Link href="/" className="font-semibold text-white underline-offset-4 hover:underline">Go to the home page</Link>
        </div>
      </div>
    </main>
  );
}
