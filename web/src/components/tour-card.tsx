import Link from "next/link";
import { ViewTransition } from "react";
import { BadgeCheck, Clock, MapPin, ShieldCheck, Star } from "lucide-react";
import { formatDuration, isOnRequest } from "@/lib/format";
import { Money } from "@/components/currency";
import type { TourCardData } from "@/lib/tours";
import { TourImage } from "@/components/tour-image";

export function TourCard({ tour, priority }: { tour: TourCardData; priority?: boolean }) {
  return (
    <Link
      href={`/tours/${tour.slug}`}
      className="group flex flex-col overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-ink/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/10"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {/* Same name as the tour page header: the photo grows into it on navigation */}
        <ViewTransition name={`tour-photo-${tour.slug}`} share="morph" default="none">
          <div className="absolute inset-0">
            <TourImage
              image={tour.image}
              slug={tour.slug}
              icon={tour.icon}
              title={tour.title}
              priority={priority}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
          </div>
        </ViewTransition>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />
        {tour.isVerified && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-brand-700 shadow-sm backdrop-blur">
            <BadgeCheck className="size-3.5 text-gold-700" /> RJ Verified
          </span>
        )}
        <span className="absolute bottom-3 left-3 flex items-center gap-1 text-sm font-medium text-white drop-shadow">
          <MapPin className="size-4" /> {tour.destination.name}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg leading-snug text-ink transition group-hover:text-brand-700">{tour.title}</h3>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink/60">
          <span className="flex items-center gap-1">
            <Clock className="size-4" /> {formatDuration(tour.durationMinutes)}
          </span>
          {tour.ratingCount > 0 ? (
            <span className="flex items-center gap-1">
              <Star className="size-4 fill-gold-500 text-gold-500" /> {tour.ratingAvg.toFixed(1)}
              <span className="text-ink/40">({tour.ratingCount})</span>
            </span>
          ) : (
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">New</span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="flex items-center gap-1 text-xs font-medium text-palm-600">
            <ShieldCheck className="size-3.5" /> {isOnRequest(tour) ? "Private tour" : "Free cancellation"}
          </p>
          {isOnRequest(tour) ? (
            <p className="text-right font-bold text-brand-700">Price on request</p>
          ) : (
          <p className="text-right leading-tight">
            <span className="block text-xs text-ink/50">from</span>
            <span className="text-xl font-bold text-ink"><Money amount={tour.basePrice} currency={tour.currency} /></span>
            <span className="text-xs text-ink/50"> / {tour.groupPrices.length ? "group" : "person"}</span>
          </p>
          )}
        </div>
      </div>
    </Link>
  );
}

export function TourCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-ink/5">
      <div className="aspect-[4/3] animate-pulse bg-brand-50" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-4/5 animate-pulse rounded bg-brand-50" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-brand-50" />
        <div className="ml-auto h-6 w-1/4 animate-pulse rounded bg-brand-50" />
      </div>
    </div>
  );
}
