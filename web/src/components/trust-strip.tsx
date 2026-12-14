import { BadgeCheck, Building2, ExternalLink, Star, type LucideIcon } from "lucide-react";
import { business, isVisible, type ReviewSource } from "@/config/business";
import { DraftFrame } from "@/components/draft-frame";

type Item = { icon: LucideIcon; title: string; detail: string; href?: string };

function reviewItem(label: string, source: ReviewSource | null): Item | null {
  // A profile with no reviews entered yet is not shown at all.
  if (!source || source.count <= 0) return null;
  return {
    icon: Star,
    // Always "x.x / 5" so a rating can never be misread.
    title: `${source.rating.toFixed(1)} / 5 on ${label}`,
    detail: `${source.count.toLocaleString("en-US")} reviews`,
    href: source.url,
  };
}

/** Proof points right under the hero: licences and independent reviews. */
export function TrustStrip({ verifiedTours }: { verifiedTours: number }) {
  const t = business.trust;
  if (!isVisible(t)) return null;

  const items = [
    t.company && { icon: Building2, title: "Registered company", detail: `${t.company.name} · ${t.company.regNo}` },
    t.sltdaLicence && { icon: BadgeCheck, title: "SLTDA licensed", detail: `Licence ${t.sltdaLicence}` },
    reviewItem("Tripadvisor", t.tripadvisor),
    reviewItem("Google", t.google),
    verifiedTours > 0 && {
      icon: BadgeCheck,
      title: `${verifiedTours} RJ Verified tours`,
      detail: "Each one checked by our team",
    },
  ].filter(Boolean) as Item[];

  if (!items.length) return null;

  return (
    <section aria-label="Why you can trust us" className="relative z-10 mx-auto -mt-10 max-w-6xl px-6">
      <DraftFrame draft={!t.published}>
        <ul className="grid divide-y divide-brand-100 rounded-card bg-white shadow-lg ring-1 ring-brand-100/60 sm:grid-cols-2 sm:divide-y-0 lg:flex lg:divide-x">
          {items.map(({ icon: Icon, title, detail, href }) => {
            const body = (
              <>
                <Icon className={`size-6 shrink-0 ${Icon === Star ? "fill-gold-500 text-gold-500" : "text-palm-600"}`} />
                <span>
                  <span className="flex items-center gap-1 font-semibold text-ink">
                    {title}
                    {href && <ExternalLink className="size-3.5 text-ink/40" />}
                  </span>
                  <span className="block text-sm text-ink/60">{detail}</span>
                </span>
              </>
            );
            return (
              <li key={title} className="flex-1">
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer"
                    className="flex h-full items-center gap-3 px-5 py-4 hover:bg-sand-50">
                    {body}
                  </a>
                ) : (
                  <div className="flex h-full items-center gap-3 px-5 py-4">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </DraftFrame>
    </section>
  );
}
