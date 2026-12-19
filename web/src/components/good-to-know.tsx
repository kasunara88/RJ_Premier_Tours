import Link from "next/link";
import { Accessibility, ArrowUpRight, Backpack, Baby, Info, MapPin, ShieldCheck, Footprints } from "lucide-react";
import type { FitnessLevel } from "@/generated/prisma/enums";
import { getCountry } from "@/config/countries";
import { isOnRequest } from "@/lib/format";
import { business, isVisible } from "@/config/business";

const FITNESS: Record<FitnessLevel, { label: string; bars: number; tone: string; text: string }> = {
  EASY: { label: "Easy", bars: 1, tone: "bg-palm-600", text: "text-palm-600" },
  MODERATE: { label: "Moderate", bars: 2, tone: "bg-gold-500", text: "text-gold-700" },
  CHALLENGING: { label: "Challenging", bars: 3, tone: "bg-coral-500", text: "text-coral-600" },
};

export type GoodToKnowTour = {
  meetingPoint: string | null;
  pickupInfo: string | null;
  latitude: number | null;
  longitude: number | null;
  fitnessLevel: FitnessLevel | null;
  activityNote: string | null;
  minAge: number | null;
  accessibility: string | null;
  whatToBring: string[];
  goodToKnow: string[];
  childPrice: number | null;
  freeCancelHours: number;
  destination: { name: string; country: string };
  basePrice: number;
};

/** Everything a guest wants to know before booking: effort, ages, where to meet, what to bring. */
export function GoodToKnow({ tour: t }: { tour: GoodToKnowTour }) {
  // Tolerate tour data cached before these fields existed (e.g. a dev server running across a migration).
  const tour = { ...t, whatToBring: t.whatToBring ?? [], goodToKnow: t.goodToKnow ?? [] };
  const fitness = tour.fitnessLevel ? FITNESS[tour.fitnessLevel] : null;
  const mapQuery =
    tour.latitude != null && tour.longitude != null
      ? `${tour.latitude},${tour.longitude}`
      : tour.meetingPoint && `${tour.meetingPoint}, ${tour.destination.name}, ${getCountry(tour.destination.country).name}`;
  const mapUrl = mapQuery ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}` : null;

  const hasTiles = fitness || tour.accessibility || tour.minAge != null || tour.childPrice != null;
  const hasAnything = hasTiles || tour.meetingPoint || tour.whatToBring.length || tour.goodToKnow.length;
  if (!hasAnything) return null;

  return (
    <div className="space-y-4">
      {hasTiles && (
        <ul className="grid gap-4 sm:grid-cols-3">
          {fitness && (
            <Tile icon={Footprints} label="Activity level">
              <p className={`flex items-center gap-2 font-semibold ${fitness.text}`}>
                <span aria-hidden className="flex items-end gap-0.5">
                  {[1, 2, 3].map((n) => (
                    <span
                      key={n}
                      style={{ height: `${6 + n * 4}px`, animationDelay: `${n * 120}ms` }}
                      className={`w-1.5 origin-bottom rounded-sm motion-safe:animate-[bar-up_0.5s_cubic-bezier(0.22,1,0.36,1)_both] ${
                        n <= fitness.bars ? fitness.tone : "bg-ink/10"
                      }`}
                    />
                  ))}
                </span>
                {fitness.label}
              </p>
              {tour.activityNote && <p className="mt-1 text-sm text-ink/65">{tour.activityNote}</p>}
            </Tile>
          )}
          <Tile icon={Baby} label="Ages">
            <p className="font-semibold text-ink">{tour.minAge != null ? `Ages ${tour.minAge}+` : "All ages welcome"}</p>
            <p className="mt-1 text-sm text-ink/65">
              {tour.childPrice != null ? "Lower prices for children, shown when you book." : "Tell us your children's ages when we confirm."}
            </p>
          </Tile>
          {tour.accessibility && (
            <Tile icon={Accessibility} label="Accessibility">
              <p className="text-sm text-ink/75">{tour.accessibility}</p>
            </Tile>
          )}
        </ul>
      )}

      {tour.meetingPoint && (
        <div className="flex flex-col gap-4 rounded-card bg-white p-5 shadow-sm ring-1 ring-ink/5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-4">
            <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-coral-500/10 text-coral-500">
              <span aria-hidden className="absolute inset-0 rounded-full bg-coral-500/20 motion-safe:animate-ping [animation-duration:2.4s]" />
              <MapPin className="relative size-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink/45">Where we meet</p>
              <p className="font-semibold text-ink">{tour.meetingPoint}</p>
              {tour.pickupInfo && <p className="mt-1 text-sm text-ink/65">{tour.pickupInfo}</p>}
            </div>
          </div>
          {mapUrl && (
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-4 py-2 text-sm font-semibold text-brand-700 ring-1 ring-brand-100 transition hover:bg-brand-50 sm:self-center"
            >
              Open in Google Maps <ArrowUpRight className="size-4" />
            </a>
          )}
        </div>
      )}

      {(tour.whatToBring.length > 0 || tour.goodToKnow.length > 0) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {tour.whatToBring.length > 0 && (
            <div className="rounded-card bg-white p-5 shadow-sm ring-1 ring-ink/5">
              <h3 className="flex items-center gap-2 font-semibold text-ink">
                <Backpack className="size-5 text-brand-500" /> What to bring
              </h3>
              <ul className="mt-3 space-y-2">
                {tour.whatToBring.map((item) => (
                  <li key={item} className="flex gap-2.5 text-ink/80">
                    <span aria-hidden className="mt-1 size-4 shrink-0 rounded border-2 border-brand-100" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {tour.goodToKnow.length > 0 && (
            <div className="rounded-card bg-gold-300/15 p-5 ring-1 ring-gold-300/40">
              <h3 className="flex items-center gap-2 font-semibold text-ink">
                <Info className="size-5 text-gold-700" /> Before you go
              </h3>
              <ul className="mt-3 space-y-2.5">
                {tour.goodToKnow.map((item) => (
                  <li key={item} className="flex gap-2.5 text-ink/80">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!isOnRequest(tour) && <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-card bg-palm-600/10 px-5 py-3 text-sm text-palm-600">
        <ShieldCheck className="size-4 shrink-0" />
        <span>
          <strong>Free cancellation</strong> up to {tour.freeCancelHours} hours before the start. Pay nothing to reserve.
        </span>
        {isVisible(business.policies) && (
          <Link href="/cancellation-policy" className="font-semibold underline underline-offset-2 hover:text-brand-700">
            Cancellation policy
          </Link>
        )}
      </p>}
    </div>
  );
}

function Tile({ icon: Icon, label, children }: { icon: typeof Info; label: string; children: React.ReactNode }) {
  return (
    <li className="rounded-card bg-white p-5 shadow-sm ring-1 ring-ink/5">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink/45">
        <Icon className="size-4 text-brand-500" /> {label}
      </p>
      <div className="mt-2">{children}</div>
    </li>
  );
}
