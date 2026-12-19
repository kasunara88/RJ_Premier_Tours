import { SectionHeading } from "@/components/home/sections";
import { TourCard } from "@/components/tour-card";
import type { TourCardData } from "@/lib/tours";

/** A heading and up to three tour cards. */
export function TourRow({ eyebrow, title, text, href, label, tours, more }: {
  eyebrow: string;
  title: string;
  text: string;
  href: string;
  label: string;
  tours: TourCardData[];
  /** Fills the row next to one or two tours. */
  more?: React.ReactNode;
}) {
  if (!tours.length) return null;
  return (
    <section aria-labelledby="favourites-heading" className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="favourites-heading" eyebrow={eyebrow} title={title} text={text} action={{ href, label }} />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((t, i) => (
            <div key={t.id} data-reveal style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties} className="flex [&>a]:flex-1">
              <TourCard tour={t} />
            </div>
          ))}
          {more}
        </div>
      </div>
    </section>
  );
}
