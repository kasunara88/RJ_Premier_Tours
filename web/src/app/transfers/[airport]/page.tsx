import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { airports, getAirport, type Airport } from "@/config/transfers";
import { photos } from "@/config/photos";
import { PageHero } from "@/components/info-page";
import { TransferBooking } from "@/components/transfer-booking";
import { todayInColombo } from "@/lib/trip-requests";

export function generateStaticParams() {
  return airports.map((a) => ({ airport: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/transfers/[airport]">): Promise<Metadata> {
  const a = getAirport((await params).airport);
  if (!a) return {};
  const places = a.routes.slice(0, 5).map((r) => r.to).join(", ");
  return {
    title: `${a.shortName} (${a.code}) transfers`,
    description: `Private transfers from ${a.shortName} (${a.code}) to ${places} and more. Fixed price per vehicle from $${Math.min(...a.routes.map((r) => r.price))}, meet and greet, flight tracking.`,
    alternates: { canonical: `/transfers/${a.slug}` },
  };
}

export default async function AirportTransferPage({ params }: PageProps<"/transfers/[airport]">) {
  const airport = getAirport((await params).airport);
  if (!airport) notFound();

  return (
    <main className="flex-1 bg-sand-50">
      <PageHero
        photo={airport.code === "HRI" ? photos.leopard : photos.galle}
        crumb="Airport transfers"
        href="/transfers"
        eyebrow={`${airport.code} · ${airport.name}`}
        title={airport.shortName}
        accent="transfers"
        intro={`${airport.intro} ${airport.meeting}`}
      />
      <div className="mx-auto max-w-6xl px-5 pt-10 pb-20 sm:px-8">
        <Suspense fallback={<div className="h-[40rem] animate-pulse rounded-card bg-white" />}>
          <Booking airport={airport} />
        </Suspense>
      </div>
    </main>
  );
}

/** Today's date is per request, so it renders below a Suspense boundary. */
async function Booking({ airport }: { airport: Airport }) {
  await connection();
  return <TransferBooking airport={airport} today={todayInColombo()} />;
}
