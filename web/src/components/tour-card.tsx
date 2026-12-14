import Link from "next/link";
import { BadgeCheck, Clock, MapPin, Star } from "lucide-react";
import { formatDuration, formatPrice } from "@/lib/format";
import type { TourCardData } from "@/lib/tours";
import { TourImage } from "@/components/tour-image";

export function TourCard({ tour, priority }: { tour: TourCardData; priority?: boolean }) {
  return (
    <Link
      href={`/tours/${tour.slug}`}
      className="group flex flex-col overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-brand-100/60 transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <div className="absolute inset-0 transition duration-500 group-hover:scale-105">
          <TourImage
            image={tour.image}
            icon={tour.icon}
            title={tour.title}
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
        </div>
        {tour.isVerified && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-brand-700 shadow">
            <BadgeCheck className="size-3.5 text-gold-500" /> RJ Verified
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-brand-500">
          <MapPin className="size-3.5" /> {tour.destination.name}
        </p>
        <h3 className="font-display mt-1.5 text-lg leading-snug text-ink group-hover:text-brand-700">{tour.title}</h3>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink/60">
          <span className="flex items-center gap-1">
            <Clock className="size-4" /> {formatDuration(tour.durationMinutes)}
          </span>
          {tour.ratingCount > 0 ? (
            <span className="flex items-center gap-1">
              <Star className="size-4 fill-gold-500 text-gold-500" /> {tour.ratingAvg.toFixed(1)}
              <span className="text-ink/40">({tour.ratingCount})</span>
            </span>
          ) : (
            <span className="text-palm-600">New</span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between pt-5">
          <p className="text-xs text-palm-600">Free cancellation · {tour.freeCancelHours}h</p>
          <p className="text-right">
            <span className="block text-xs text-ink/50">from</span>
            <span className="text-xl font-semibold text-brand-700">{formatPrice(tour.basePrice, tour.currency)}</span>
            <span className="text-xs text-ink/50"> / person</span>
          </p>
        </div>
      </div>
    </Link>
  );
}

export function TourCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-brand-100/60">
      <div className="aspect-[4/3] animate-pulse bg-brand-50" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-brand-50" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-brand-50" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-brand-50" />
        <div className="ml-auto h-6 w-1/4 animate-pulse rounded bg-brand-50" />
      </div>
    </div>
  );
}
