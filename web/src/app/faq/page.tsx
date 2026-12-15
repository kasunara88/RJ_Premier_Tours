import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Plus } from "lucide-react";
import { business, isVisible } from "@/config/business";
import { faqGroups } from "@/config/faq";
import { photos } from "@/config/photos";
import { PageHero } from "@/components/info-page";
import { DraftFrame } from "@/components/draft-frame";
import { WhatsAppButton } from "@/components/whatsapp";

export const metadata: Metadata = {
  title: "FAQ: booking, payment and travel questions",
  description:
    "How booking works, when you pay, free cancellation, pickups, what to wear to temples, visas and more. Answered by our local team.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  // Several answers state policy, so the FAQ goes live together with the policy pages.
  if (!isVisible(business.policies)) notFound();

  const structured = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqGroups.flatMap((g) =>
      g.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    ),
  };

  return (
    <main className="flex-1 bg-sand-50">
      <script
        type="application/ld+json"
        // Escape "<" so text can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }}
      />
      <PageHero
        photo={photos.tea}
        crumb="FAQ"
        href="/faq"
        eyebrow="Good questions"
        title="Everything you might"
        accent="want to ask"
        intro="Straight answers about booking, paying, cancelling and travelling in Sri Lanka. Can't find yours? Ask us on WhatsApp."
      >
        <nav aria-label="Topics" className="animate-fade-up mt-8 flex flex-wrap gap-2 [animation-delay:240ms] [text-shadow:none]">
          {faqGroups.map((g) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium ring-1 ring-white/25 backdrop-blur transition hover:bg-white hover:text-brand-900"
            >
              {g.title}
            </a>
          ))}
        </nav>
      </PageHero>

      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <DraftFrame draft={!business.policies.published}>
          <div className="space-y-14 p-1">
            {faqGroups.map((g) => (
              <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className="scroll-mt-28">
                <h2 id={`${g.id}-title`} className="text-2xl text-brand-900 sm:text-3xl">{g.title}</h2>
                <div className="mt-5 divide-y divide-ink/5 overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-ink/5">
                  {g.items.map((f) => (
                    <details key={f.q} name={g.id} className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-ink transition hover:bg-sand-50 sm:px-6 [&::-webkit-details-marker]:hidden">
                        {f.q}
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition duration-300 group-open:rotate-45 group-open:bg-coral-500 group-open:text-white">
                          <Plus className="size-4" />
                        </span>
                      </summary>
                      <div className="px-5 pb-5 text-ink/75 motion-safe:animate-[route-in_0.35s_cubic-bezier(0.22,1,0.36,1)_both] sm:px-6">
                        <p className="max-w-prose leading-relaxed">{f.a}</p>
                        {f.link && (
                          f.link.href.startsWith("http") ? (
                            <a href={f.link.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 font-semibold text-brand-700 hover:text-coral-500">
                              {f.link.label} <ArrowUpRight className="size-4" />
                            </a>
                          ) : (
                            <Link href={f.link.href} className="mt-3 inline-flex items-center gap-1 font-semibold text-brand-700 hover:text-coral-500">
                              {f.link.label} <ArrowUpRight className="size-4" />
                            </Link>
                          )
                        )}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </DraftFrame>

        <div className="mt-16 rounded-card bg-brand-900 p-8 text-center text-white sm:p-10">
          <h2 className="text-2xl sm:text-3xl">Still wondering about something?</h2>
          <p className="mx-auto mt-2 max-w-md text-white/75">Ask a real person on our local team. No bots, no forms.</p>
          <WhatsAppButton variant="light" label="Ask on WhatsApp" className="mt-6 rounded-full! px-6 py-3" />
        </div>
      </div>
    </main>
  );
}
