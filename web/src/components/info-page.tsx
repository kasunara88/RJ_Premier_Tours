import Image from "next/image";
import { FileText } from "lucide-react";
import type { Photo } from "@/config/photos";
import { Breadcrumbs } from "@/components/places";
import { DraftFrame } from "@/components/draft-frame";
import { legalContact } from "@/lib/legal";

/** Photo header shared by About, Contact and FAQ. */
export function PageHero({
  photo,
  crumb,
  href,
  eyebrow,
  title,
  accent,
  intro,
  children,
}: {
  photo: Photo;
  crumb: string;
  href: string;
  eyebrow: string;
  title: string;
  /** Italic gold words after the title. */
  accent?: string;
  intro: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-950 text-white">
      <Image src={photo.src} alt="" fill priority placeholder="blur" sizes="100vw" className="-z-10 object-cover opacity-45" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/90 via-brand-950/65 to-brand-950/30" />
      <div className="mx-auto max-w-6xl px-5 pt-8 pb-28 [text-shadow:0_2px_18px_rgb(4_33_42/0.5)] sm:px-8">
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: crumb, href }]} />
        <p className="animate-fade-up mt-10 text-sm font-semibold uppercase tracking-[0.18em] text-gold-300">{eyebrow}</p>
        <h1 className="animate-fade-up mt-3 max-w-3xl text-4xl [animation-delay:80ms] sm:text-6xl">
          {title}
          {accent && (
            <>
              {" "}
              <span className="font-serif font-medium italic text-gold-300">{accent}</span>
            </>
          )}
        </h1>
        <p className="animate-fade-up mt-5 max-w-2xl text-lg text-white/85 [animation-delay:160ms]">{intro}</p>
        {children}
      </div>
    </section>
  );
}

/** Readable long-form text (policies). Styles plain HTML tags inside it. */
const prose =
  "text-ink/80 leading-relaxed [&_a]:font-medium [&_a]:text-brand-700 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-coral-500 [&_h3]:mt-6 [&_h3]:font-semibold [&_h3]:text-ink [&_li]:mt-1.5 [&_p]:mt-3 [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

/** Privacy, Terms, Cancellation: title band, contents list on the side, numbered sections. */
export function LegalPage({
  title,
  intro,
  updated,
  draft,
  sections,
}: {
  title: string;
  intro: React.ReactNode;
  updated: string;
  draft: boolean;
  sections: LegalSection[];
}) {
  return (
    <main className="flex-1 bg-sand-50">
      <section className="bg-brand-950 text-white">
        <div className="mx-auto max-w-6xl px-5 pt-8 pb-14 sm:px-8">
          <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: title, href: "#" }]} />
          <p className="mt-10 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-gold-300">
            <FileText className="size-4" /> Last updated {updated}
          </p>
          <h1 className="mt-3 text-4xl sm:text-5xl">{title}</h1>
          <div className="mt-4 max-w-2xl text-lg text-white/80">{intro}</div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[220px_1fr]">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-28">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink/45">On this page</p>
            <ol className="mt-3 space-y-1 border-l border-ink/10 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="-ml-px block border-l-2 border-transparent py-1 pl-3 text-ink/60 transition hover:border-coral-500 hover:text-ink">
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <DraftFrame draft={draft}>
          <div className="rounded-card bg-white p-6 shadow-sm ring-1 ring-ink/5 sm:p-10">
            {draft && (
              <p className="mb-8 rounded-xl bg-gold-500/15 px-4 py-3 text-sm text-gold-700">
                Starting draft written for how this site works today. Have it checked before launch, then set{" "}
                <code className="font-semibold">policies.published: true</code> in src/config/business.ts.
              </p>
            )}
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-28 border-t border-ink/5 pt-8 first:border-0 first:pt-0 [&+section]:mt-8">
                <h2 id={`${s.id}-title`} className="text-xl text-brand-900 sm:text-2xl">
                  <span className="mr-2 text-gold-700">{i + 1}.</span>
                  {s.title}
                </h2>
                <div className={prose}>{s.body}</div>
              </section>
            ))}
          </div>
        </DraftFrame>
      </div>
    </main>
  );
}

/** "How to reach us" lines used at the end of each policy. */
export function LegalContactList() {
  const c = legalContact();
  return (
    <ul>
      <li>
        <strong>{c.name}</strong>
        {c.regNo && <> · company registration {c.regNo}</>}
      </li>
      {c.address && <li>{c.address.join(", ")}</li>}
      {c.email && (
        <li>
          Email: <a href={`mailto:${c.email}`}>{c.email}</a>
        </li>
      )}
      {c.whatsapp && <li>WhatsApp: {c.whatsapp}</li>}
    </ul>
  );
}
