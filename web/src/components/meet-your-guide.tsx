import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Check, Languages, Users } from "lucide-react";
import { business, isVisible } from "@/config/business";
import { countries, type CountryCode } from "@/config/countries";
import { DraftFrame } from "@/components/draft-frame";
import { WhatsAppButton } from "@/components/whatsapp";

/** A real face behind the brand: the guide's story, credentials and a direct line. */
export function MeetYourGuide({ country: code = "LK" }: { country?: CountryCode }) {
  const country = countries[code];
  const g = code === "JP" ? business.guideJapan : business.guide;
  if (!isVisible(g)) return null;

  const firstName = g.name.split(" ")[0];
  const initials = g.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const stats = [
    g.yearsExperience > 0 && { icon: Award, value: `${g.yearsExperience}+`, label: "years guiding" },
    g.guestsHosted > 0 && { icon: Users, value: `${g.guestsHosted.toLocaleString("en-US")}+`, label: "guests hosted" },
    g.languages.length > 0 && { icon: Languages, value: g.languages.join(" · "), label: "languages" },
  ].filter(Boolean) as { icon: typeof Award; value: string; label: string }[];

  return (
    <section id={`guide-${country.slug}`} aria-labelledby={`guide-heading-${code}`} className="scroll-mt-20 bg-white py-24">
      <div className="mx-auto max-w-6xl px-6">
        <DraftFrame draft={!g.published}>
          <div className="grid items-center gap-12 p-2 lg:grid-cols-[400px_1fr]">
            {/* Photo */}
            <div className="relative mx-auto w-full max-w-sm">
              <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-gradient-to-br from-brand-500 to-brand-900 shadow-xl">
                {g.photo ? (
                  <Image src={g.photo} alt={`${g.name}, ${g.role}`} fill sizes="(min-width: 1024px) 400px, 90vw" className="object-cover" />
                ) : (
                  <span className="font-display absolute inset-0 flex items-center justify-center text-8xl text-white/30" aria-hidden>
                    {initials}
                  </span>
                )}
              </div>
              {g.credentials[0] && (
                <p className="absolute -bottom-5 left-1/2 flex w-max max-w-[90%] -translate-x-1/2 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-700 shadow-lg ring-1 ring-brand-100">
                  <Award className="size-4 shrink-0 text-gold-500" /> {g.credentials[0]}
                </p>
              )}
            </div>

            {/* Story */}
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-gold-500">Meet your guide in {country.name}</p>
              <h2 id={`guide-heading-${code}`} className="font-display mt-2 text-4xl text-brand-700">{g.name}</h2>
              <p className="mt-1 text-ink/60">{g.role}</p>

              <p className="mt-6 text-lg leading-relaxed text-ink/80">{g.bio}</p>

              {g.quote && (
                <blockquote className="font-display mt-6 border-l-4 border-gold-500 pl-5 text-xl italic text-brand-700">
                  “{g.quote}”
                </blockquote>
              )}

              {stats.length > 0 && (
                <dl className="mt-8 grid gap-4 sm:grid-cols-3">
                  {stats.map(({ icon: Icon, value, label }) => (
                    <div key={label} className="rounded-lg bg-sand-50 p-4">
                      <Icon className="size-5 text-brand-500" />
                      <dd className="mt-2 font-semibold text-ink">{value}</dd>
                      <dt className="text-sm text-ink/60">{label}</dt>
                    </div>
                  ))}
                </dl>
              )}

              {g.credentials.length > 1 && (
                <ul className="mt-6 space-y-2">
                  {g.credentials.slice(1).map((c) => (
                    <li key={c} className="flex gap-2 text-ink/80">
                      <Check className="mt-0.5 size-4 shrink-0 text-palm-600" /> {c}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <WhatsAppButton
                  label={`Chat with ${firstName}`}
                  message={`Hi ${firstName}! I found RJ Global Travels and I'd love your advice on my ${country.name} trip.`}
                  country={code}
                />
                <Link href={`/tours?country=${code}`} className="flex items-center gap-1 font-medium text-brand-700 hover:text-brand-500">
                  See {firstName}&apos;s tours <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </DraftFrame>
      </div>
    </section>
  );
}
