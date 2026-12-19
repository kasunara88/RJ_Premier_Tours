import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { AlertTriangle, CalendarOff, Undo2 } from "lucide-react";
import { BlockDatesForm } from "@/components/admin/block-dates-form";
import { Badge, EmptyState, PageHeader, PanelSkeleton } from "@/components/admin/ui";
import { blockReasons, type BlockReason } from "@/config/blocked-dates";
import { countries, getCountry, todayIn } from "@/config/countries";
import { requireRole } from "@/lib/auth-guards";
import { countryScope, dateKey, departureDays, recentDays, tourScope } from "@/lib/blocked-dates";
import { releaseExpiredHolds } from "@/lib/bookings";
import { db } from "@/lib/db";
import { unblockDateAction } from "./actions";

export const metadata: Metadata = { title: "Block dates · Admin" };

export default function BlockDatesPage() {
  return (
    <>
      <PageHeader
        title="Block dates"
        description="Sold a day on Viator, or taking a day off? Block it here and nobody can book it on our website. Bookings you already have stay as they are."
      />
      <Suspense fallback={<PanelSkeleton />}>
        <BlockDates />
      </Suspense>
    </>
  );
}

async function BlockDates() {
  // Check here, next to the data: layouts render in parallel with pages.
  await requireRole("ADMIN", "/admin/blocked-dates");
  await connection();
  await releaseExpiredHolds();

  const since = recentDays();
  const [tours, blockRows, bookingRows] = await Promise.all([
    db.tour.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { title: "asc" },
      select: { id: true, title: true, destination: { select: { country: true } } },
    }),
    db.blockedDate.findMany({
      where: { date: { gte: since } },
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
      include: { tour: { select: { title: true, destination: { select: { country: true } } } } },
    }),
    db.booking.findMany({
      where: { status: { in: ["PENDING", "CONFIRMED"] }, availability: { startsAt: { gte: since } } },
      select: {
        reference: true, status: true, tourId: true,
        availability: { select: { startsAt: true } },
        tour: { select: { timezone: true, durationMinutes: true, destination: { select: { country: true } } } },
      },
    }),
  ]);

  const bookings = bookingRows.map((b) => ({
    reference: b.reference,
    status: b.status,
    scopes: [tourScope(b.tourId), countryScope(b.tour.destination.country)],
    days: departureDays(b.availability.startsAt, b.tour.timezone, b.tour.durationMinutes),
  }));

  const blocks = blockRows
    .map((b) => {
      const country = getCountry(b.tour?.destination.country ?? b.scope.replace("country:", ""));
      const day = dateKey(b.date);
      return {
        id: b.id, scope: b.scope, day, country, note: b.note,
        title: b.tour?.title ?? `All tours in ${country.name}`,
        reason: blockReasons[b.reason as BlockReason] ?? blockReasons.other,
        clashes: bookings.filter((x) => x.scopes.includes(b.scope) && x.days.includes(day)),
      };
    })
    .filter((b) => b.day >= todayIn(b.country.code));

  const groups = Object.values(countries)
    .map((c) => ({
      code: c.code, name: c.name, flag: c.flag, scope: countryScope(c.code), today: todayIn(c.code),
      tours: tours.filter((t) => t.destination.country === c.code).map((t) => ({ scope: tourScope(t.id), title: t.title })),
    }))
    .filter((c) => c.tours.length > 0);

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      <BlockDatesForm
        groups={groups}
        blocked={blocks.map(({ scope, day }) => ({ scope, day }))}
        booked={bookings.flatMap((b) => b.days.map((day) => ({ scopes: b.scopes, day })))}
      />

      <section aria-labelledby="blocked-list">
        <h2 id="blocked-list" className="font-semibold text-ink">
          Blocked days <span className="ml-1 rounded-md bg-ink/5 px-1.5 text-sm font-medium text-ink/60 tabular-nums">{blocks.length}</span>
        </h2>
        {blocks.length === 0 ? (
          <div className="-mt-3">
            <EmptyState icon={CalendarOff} title="No days are blocked" text="Every open date can be booked on the website." />
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-ink/5 rounded-2xl bg-white shadow-sm ring-1 ring-ink/5">
            {blocks.map((b) => {
              const d = new Date(`${b.day}T00:00:00Z`);
              const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(d);
              return (
                <li key={b.id} className="flex items-start gap-4 px-4 py-4 sm:px-5">
                  <p className="w-14 shrink-0 rounded-xl bg-brand-50 py-1.5 text-center leading-tight text-brand-900">
                    <span className="block text-[11px] text-brand-700">{part({ weekday: "short" })}</span>
                    <span className="block text-lg font-bold tabular-nums">{part({ day: "numeric" })}</span>
                    <span className="block text-[11px] text-brand-700">{part({ month: "short", year: "2-digit" })}</span>
                  </p>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-semibold text-ink"><span aria-hidden className="mr-1.5">{b.country.flag}</span>{b.title}</p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-2"><Badge tone="brand">{b.reason}</Badge>{b.note && <span className="text-ink/60">{b.note}</span>}</p>
                    {b.clashes.length > 0 && (
                      <p className="mt-2 flex gap-2 rounded-lg bg-coral-500/10 px-3 py-2 text-coral-600">
                        <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                        <span>
                          Also booked on our site:{" "}
                          {b.clashes.map((c, i) => (
                            <span key={c.reference}>
                              {i > 0 && ", "}
                              <Link href={`/admin/bookings?status=${c.status}`} className="font-semibold underline">{c.reference}</Link>
                              {c.status === "PENDING" ? " (waiting)" : " (confirmed)"}
                            </span>
                          ))}
                        </span>
                      </p>
                    )}
                  </div>
                  <form action={unblockDateAction}>
                    <input type="hidden" name="id" value={b.id} />
                    <button aria-label={`Unblock ${part({ day: "numeric", month: "long" })}, ${b.title}`}
                      className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-ink/70 ring-1 ring-ink/10 transition hover:bg-ink/5 hover:text-ink">
                      <Undo2 className="hidden size-4 sm:block" /> Unblock
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
