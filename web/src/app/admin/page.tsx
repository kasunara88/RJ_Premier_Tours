import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  CalendarCheck,
  CarFront,
  CircleDollarSign,
  Clock,
  Hourglass,
  Map,
  PlaneLanding,
  PlaneTakeoff,
  Star,
  type LucideIcon,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { releaseExpiredHolds } from "@/lib/bookings";
import { formatPrice } from "@/lib/format";
import { getAirport } from "@/config/transfers";
import { Badge, PageHeader, Panel } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Dashboard · Admin" };

const TZ = "Asia/Colombo";
const DAY = 86_400_000;
const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
const shortDay = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", timeZone: TZ });
const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);

export default function AdminDashboard() {
  return (
    <>
      <PageHeader title="Dashboard" description="What needs you now, what's coming up, and how bookings are going." />
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard />
      </Suspense>
    </>
  );
}

async function Dashboard() {
  // Check here, next to the data: layouts render in parallel with pages.
  await requireRole("ADMIN", "/admin");
  await connection();
  await releaseExpiredHolds();

  const now = new Date();
  const todayStart = new Date(`${dayKey(now)}T00:00:00+05:30`);
  const in2Days = new Date(todayStart.getTime() + 2 * DAY);
  const in7Days = new Date(todayStart.getTime() + 7 * DAY);
  const chartStart = new Date(todayStart.getTime() - 13 * DAY);
  const monthStart = new Date(`${dayKey(now).slice(0, 7)}-01T00:00:00+05:30`);

  const [pending, expiringSoon, upcoming, newTransfers, newTrips, monthValue, ratings, recent, schedule, transfers, onHold] = await Promise.all([
    db.booking.count({ where: { status: "PENDING" } }),
    db.booking.count({ where: { status: "PENDING", holdExpiresAt: { lte: new Date(now.getTime() + 3 * 3600_000) } } }),
    db.booking.aggregate({
      where: { status: "CONFIRMED", availability: { startsAt: { gte: now, lt: in7Days } } },
      _count: true,
      _sum: { adults: true, children: true },
    }),
    db.transferRequest.count({ where: { status: "NEW" } }),
    db.tripRequest.count({ where: { status: "NEW" } }),
    db.booking.aggregate({ where: { status: { in: ["CONFIRMED", "COMPLETED"] }, createdAt: { gte: monthStart } }, _sum: { total: true }, _count: true }),
    db.review.aggregate({ where: { published: true }, _avg: { rating: true }, _count: true }),
    db.booking.findMany({ where: { createdAt: { gte: chartStart } }, select: { createdAt: true, status: true } }),
    db.booking.findMany({
      where: { status: { in: ["PENDING", "CONFIRMED"] }, availability: { startsAt: { gte: todayStart, lt: in2Days } } },
      orderBy: { availability: { startsAt: "asc" } },
      select: {
        id: true, reference: true, status: true, adults: true, children: true, leadName: true, pickupLocation: true,
        tour: { select: { title: true } }, availability: { select: { startsAt: true } },
      },
    }),
    db.transferRequest.findMany({
      where: { status: { in: ["NEW", "CONFIRMED"] }, pickupAt: { gte: todayStart, lt: in2Days } },
      orderBy: { pickupAt: "asc" },
    }),
    db.booking.findMany({
      where: { status: "PENDING" },
      orderBy: { holdExpiresAt: "asc" },
      take: 5,
      select: { id: true, reference: true, leadName: true, holdExpiresAt: true, total: true, currency: true, tour: { select: { title: true } } },
    }),
  ]);

  // Booking requests per day for the last 14 days.
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(chartStart.getTime() + i * DAY);
    const key = dayKey(d);
    const rows = recent.filter((b) => dayKey(b.createdAt) === key);
    const lost = rows.filter((b) => b.status === "EXPIRED" || b.status === "CANCELLED").length;
    return { key, label: shortDay.format(d), kept: rows.length - lost, lost };
  });
  const totalKept = days.reduce((s, d) => s + d.kept, 0);

  type Item = { at: Date; kind: "tour" | "arrive" | "leave"; title: string; detail: string; ref: string; href: string; pending: boolean };
  const items: Item[] = [
    ...schedule.map((b) => {
      const guests = b.adults + b.children;
      return {
        at: b.availability.startsAt,
        kind: "tour" as const,
        title: b.tour.title,
        detail: `${b.leadName} · ${guests} guest${guests === 1 ? "" : "s"}${b.pickupLocation ? ` · pickup ${b.pickupLocation}` : ""}`,
        ref: b.reference,
        href: `/admin/bookings?status=${b.status}`,
        pending: b.status === "PENDING",
      };
    }),
    ...transfers.map((t) => {
      const airport = getAirport(t.airport)?.shortName ?? t.airport;
      const arriving = t.direction === "from-airport";
      return {
        at: t.pickupAt,
        kind: arriving ? ("arrive" as const) : ("leave" as const),
        title: arriving ? `${airport} → ${t.place}` : `${t.place} → ${airport}`,
        detail: `${t.leadName} · ${t.passengers} pax · ${t.vehicle}${t.flight ? ` · ${t.flight}` : ""}`,
        ref: t.reference,
        href: `/admin/transfers?status=${t.status}`,
        pending: t.status === "NEW",
      };
    }),
  ].sort((a, b) => a.at.getTime() - b.at.getTime());
  const todayKey = dayKey(now);

  return (
    <div className="mt-6 space-y-6">
      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat icon={Hourglass} label="Waiting for you" value={pending + newTransfers + newTrips} href="/admin/bookings"
          note={expiringSoon > 0 ? `${expiringSoon} hold${expiringSoon === 1 ? "" : "s"} end within 3 h` : [plural(pending, "booking"), plural(newTransfers, "transfer"), plural(newTrips, "trip")].join(" · ")}
          alert={expiringSoon > 0} delay={0} />
        <Stat icon={CalendarCheck} label="Tours next 7 days" value={upcoming._count} href="/admin/bookings?status=CONFIRMED"
          note={`${(upcoming._sum.adults ?? 0) + (upcoming._sum.children ?? 0)} guests confirmed`} delay={1} />
        <Stat icon={CircleDollarSign} label="Booked this month" value={formatPrice(monthValue._sum.total?.toNumber() ?? 0, "USD")} href="/admin/bookings?status=CONFIRMED"
          note={`${monthValue._count} confirmed booking${monthValue._count === 1 ? "" : "s"}`} delay={2} />
        <Stat icon={Star} label="Guest rating" value={ratings._count && ratings._avg.rating != null ? ratings._avg.rating.toFixed(1) : "–"} href="/admin/reviews"
          note={ratings._count ? `${ratings._count} published review${ratings._count === 1 ? "" : "s"}` : "No reviews yet"} delay={3} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px] [&>*]:min-w-0">
        {/* Schedule */}
        <Panel title="Today & tomorrow" action={<span className="text-xs text-ink/45">Sri Lanka time</span>}>
          {items.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-ink/50">Nothing scheduled for today or tomorrow.</p>
          ) : (
            <ol className="divide-y divide-ink/5">
              {items.map((it, i) => {
                const Icon = it.kind === "tour" ? CalendarCheck : it.kind === "arrive" ? PlaneLanding : PlaneTakeoff;
                const showDay = i === 0 || dayKey(items[i - 1].at) !== dayKey(it.at);
                return (
                  <li key={`${it.kind}-${it.ref}`}>
                    {showDay && (
                      <p className="bg-ink/[0.02] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-ink/45">
                        {dayKey(it.at) === todayKey ? "Today" : "Tomorrow"}
                      </p>
                    )}
                    <Link href={it.href} className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-ink/[0.02] sm:gap-4">
                      <span className="w-11 shrink-0 font-mono text-sm font-semibold tabular-nums text-ink">{time.format(it.at)}</span>
                      <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${it.kind === "tour" ? "bg-brand-50 text-brand-700" : "bg-gold-300/25 text-gold-700"}`}>
                        <Icon className="size-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">{it.title}</span>
                        <span className="block truncate text-xs text-ink/55">{it.detail}</span>
                      </span>
                      {it.pending ? <Badge tone="coral">Not confirmed</Badge> : <Badge tone="green">Confirmed</Badge>}
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title="Seats on hold" action={<Link href="/admin/bookings" className="text-xs font-semibold text-brand-700 hover:underline">All bookings</Link>}>
            {onHold.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-ink/50">No bookings waiting for you.</p>
            ) : (
              <ul className="divide-y divide-ink/5">
                {onHold.map((b) => {
                  const left = b.holdExpiresAt ? b.holdExpiresAt.getTime() - now.getTime() : 0;
                  const urgent = left < 3 * 3600_000;
                  return (
                    <li key={b.id}>
                      <Link href="/admin/bookings?status=PENDING" className="flex items-center gap-3 px-5 py-3 transition hover:bg-ink/[0.02]">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-ink">{b.leadName}</span>
                          <span className="block truncate text-xs text-ink/55">{b.reference} · {b.tour.title}</span>
                        </span>
                        <span className="text-right">
                          <span className="block text-sm font-semibold tabular-nums">{formatPrice(b.total.toNumber(), b.currency)}</span>
                          <span className={`flex items-center justify-end gap-1 text-xs ${urgent ? "font-semibold text-coral-600" : "text-ink/50"}`}>
                            <Clock className="size-3" /> {formatLeft(left)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <div className="grid grid-cols-2 gap-3">
            <Shortcut href="/admin/transfers" icon={CarFront} label="transfers" value={newTransfers} />
            <Shortcut href="/admin/trip-requests" icon={Map} label="trip requests" value={newTrips} />
          </div>
        </div>
      </div>

      <Panel title="Booking requests, last 14 days" action={<span className="text-xs text-ink/45">{totalKept} kept</span>}>
        <BarChart days={days} />
      </Panel>
    </div>
  );
}

function Stat({ icon: Icon, label, value, note, href, alert = false, delay }: {
  icon: LucideIcon; label: string; value: string | number; note: string; href: string; alert?: boolean; delay: number;
}) {
  return (
    <Link href={href} style={{ animationDelay: `${delay * 70}ms` }}
      className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5 transition hover:-translate-y-0.5 hover:shadow-md motion-safe:animate-[step-in_0.45s_cubic-bezier(0.22,1,0.36,1)_both] sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-ink/55 sm:text-sm">{label}</p>
        <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${alert ? "bg-coral-500 text-white" : "bg-brand-50 text-brand-700"}`}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-ink tabular-nums sm:text-3xl">{value}</p>
      <p className={`mt-1 truncate pr-5 text-xs ${alert ? "font-semibold text-coral-600" : "text-ink/50"}`}>{note}</p>
      <ArrowRight className="absolute right-4 bottom-4 size-4 text-ink/20 transition group-hover:translate-x-0.5 group-hover:text-brand-700" />
    </Link>
  );
}

function Shortcut({ href, icon: Icon, label, value }: { href: string; icon: LucideIcon; label: string; value: number }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5 transition hover:shadow-md">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-300/25 text-gold-700"><Icon className="size-5" /></span>
      <span>
        <span className="block text-xl font-bold tabular-nums">{value}</span>
        <span className="text-xs text-ink/55">new {label}</span>
      </span>
    </Link>
  );
}

/** Bars per day: kept requests in teal, expired or cancelled stacked on top in a light tint. */
function BarChart({ days }: { days: { key: string; label: string; kept: number; lost: number }[] }) {
  const max = Math.max(1, ...days.map((d) => d.kept + d.lost));
  return (
    <div className="px-5 pt-8 pb-4">
      <div className="flex h-40 items-end gap-1.5 sm:gap-2.5" role="img"
        aria-label={`Booking requests per day: ${days.map((d) => `${d.label} ${d.kept}`).join(", ")}`}>
        {days.map((d, i) => (
          <div key={d.key} className="group relative flex h-full flex-1 flex-col justify-end">
            <span className="pointer-events-none absolute top-0 left-1/2 z-10 -translate-x-1/2 -translate-y-full rounded-md bg-brand-950 px-2 py-1 text-[11px] whitespace-nowrap text-white opacity-0 transition group-hover:opacity-100">
              {d.label}: {d.kept} kept{d.lost ? `, ${d.lost} lost` : ""}
            </span>
            {d.lost > 0 && <div className="rounded-t-md bg-brand-100" style={{ height: `${(d.lost / max) * 100}%` }} />}
            <div style={{ height: `${(d.kept / max) * 100}%`, animationDelay: `${i * 30}ms` }}
              className={`origin-bottom bg-gradient-to-t from-brand-700 to-brand-500 motion-safe:animate-[grow-y_0.6s_cubic-bezier(0.22,1,0.36,1)_both] ${d.lost ? "" : "rounded-t-md"}`} />
            {d.kept + d.lost === 0 && <div className="h-0.5 rounded-full bg-ink/10" />}
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-2.5">
        {days.map((d, i) => (
          <span key={d.key} className={`flex-1 text-center text-[10px] text-ink/40 ${i % 2 ? "max-sm:invisible" : ""}`}>{d.label.split(" ")[1]}</span>
        ))}
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-4 text-xs text-ink/50">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-brand-700" /> Kept</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-brand-100" /> Expired or cancelled</span>
      </p>
    </div>
  );
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function formatLeft(ms: number) {
  if (ms <= 0) return "ending now";
  const h = Math.floor(ms / 3600_000);
  const m = Math.floor((ms % 3600_000) / 60_000);
  return h ? `${h} h ${m} min left` : `${m} min left`;
}

function DashboardSkeleton() {
  return (
    <div className="mt-6 space-y-6">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-white ring-1 ring-ink/5" />)}
      </div>
      <div className="h-80 animate-pulse rounded-2xl bg-white ring-1 ring-ink/5" />
    </div>
  );
}
