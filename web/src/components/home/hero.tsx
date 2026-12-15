import Form from "next/form";
import Image from "next/image";
import { BadgeCheck, MapPin, MessageCircle, Search, ShieldCheck } from "lucide-react";
import { photos } from "@/config/photos";
import { DatePicker } from "@/components/ui/date-picker";
import { GuestStepper } from "@/components/ui/guest-stepper";
import { HeroMediaFooter, HeroMotionProvider, HeroVideo, RouteChip } from "./hero-video";

/** Full-bleed hero: the airport-to-anywhere journey video over a still photo, with a floating search bar. */
export function Hero() {
  const photo = photos.hero;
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
        <HeroVideo />
        {/* Readability: darker on the left/bottom where the text sits */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/90 via-brand-950/60 to-brand-950/15" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-brand-950/80 to-transparent" />

        <div className="relative mx-auto flex min-h-[calc(100svh-4.5rem)] max-w-7xl flex-col justify-center px-5 pb-28 pt-16 [text-shadow:0_2px_18px_rgb(4_33_42/0.55)] sm:px-8 lg:min-h-[720px]">
          <p className="animate-fade-up inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-medium backdrop-blur">
            <BadgeCheck className="size-4 text-gold-300" /> Sri Lanka · hand-checked tours
          </p>

          <h1 className="animate-fade-up mt-6 max-w-3xl text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-7xl [animation-delay:80ms]">
            Tours you can trust,{" "}
            <span className="font-serif font-medium italic text-gold-300">with a real person</span>{" "}
            by your side.
          </h1>
          <p className="animate-fade-up mt-6 max-w-xl text-lg text-white/85 [animation-delay:160ms]">
            Private tours, safaris and day trips across Sri Lanka, with clear prices and a local team on WhatsApp
            from the moment you book.
          </p>

          <Form
            action="/tours"
            className="animate-fade-up mt-10 grid max-w-4xl gap-2 rounded-3xl bg-white p-2 text-ink [text-shadow:none] shadow-2xl shadow-brand-950/40 sm:grid-cols-[1.3fr_1fr_0.7fr_auto] sm:rounded-full [animation-delay:240ms]"
          >
            <Field icon={MapPin} label="Where to?">
              <input name="q" placeholder="Sigiriya, Ella, safari…" className="w-full bg-transparent outline-none placeholder:text-ink/40" />
            </Field>
            <DatePicker name="date" label="When" variant="inline" />
            <GuestStepper name="guests" label="Guests" defaultValue={2} variant="inline" />
            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-2xl bg-coral-500 px-7 py-4 font-semibold text-white transition hover:bg-coral-600 sm:rounded-full"
            >
              <Search className="size-5" /> Search
            </button>
          </Form>

          <ul className="animate-fade-up mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85 [animation-delay:320ms]">
            <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-gold-300" /> Free cancellation</li>
            <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-gold-300" /> No hidden fees</li>
            <li className="flex items-center gap-2"><MessageCircle className="size-4 text-gold-300" /> Real people on WhatsApp</li>
          </ul>

          <RouteChip className="animate-fade-up mt-8 w-fit [animation-delay:400ms]" />
        </div>

        <HeroMediaFooter photoCredit={photo.credit} photoUrl={photo.url} />
      </HeroMotionProvider>
    </section>
  );
}

function Field({ icon: Icon, label, children }: { icon: typeof MapPin; label: string; children: React.ReactNode }) {
  return (
    <label className="flex items-center gap-3 rounded-2xl px-4 py-2.5 transition hover:bg-sand-50 sm:rounded-full">
      <Icon className="size-5 shrink-0 text-brand-500" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink/50">{label}</span>
        {children}
      </span>
    </label>
  );
}
