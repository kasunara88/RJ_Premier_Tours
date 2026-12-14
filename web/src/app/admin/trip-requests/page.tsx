import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Mail } from "lucide-react";
import { WhatsAppIcon } from "@/components/whatsapp";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { hotelLevels, labelOf, tripBudgets, tripPaces } from "@/config/trip-planner";
import { describeInterests, describeWhen, describeWhere, describeWho } from "@/lib/trip-summary";
import type { TripRequestStatus } from "@/generated/prisma/enums";
import { updateTripRequestAction } from "./actions";

export const metadata: Metadata = { title: "Trip requests · Admin" };

const TABS: { status: TripRequestStatus; label: string }[] = [
  { status: "NEW", label: "New" },
  { status: "IN_PROGRESS", label: "In progress" },
  { status: "QUOTED", label: "Quoted" },
  { status: "BOOKED", label: "Booked" },
  { status: "CLOSED", label: "Closed" },
];

const received = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Colombo",
});
const day = (d: Date) => d.toISOString().slice(0, 10);

export default function AdminTripRequestsPage({ searchParams }: PageProps<"/admin/trip-requests">) {
  return (
    <>
      <h1 className="font-display text-3xl text-brand-700">Trip requests</h1>
      <p className="mt-1 text-ink/60">From the &ldquo;Plan my trip&rdquo; form. Newest first.</p>
      <Suspense fallback={<div className="mt-6 h-64 animate-pulse rounded-card bg-white" />}>
        <RequestList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function RequestList({ searchParams }: { searchParams: PageProps<"/admin/trip-requests">["searchParams"] }) {
  // Check here, next to the data: layouts render in parallel with pages.
  await requireRole("ADMIN", "/admin/trip-requests");
  await connection();
  const requested = (await searchParams).status;
  const status = TABS.find((t) => t.status === requested)?.status ?? "NEW";

  const [requests, counts] = await Promise.all([
    db.tripRequest.findMany({ where: { status }, orderBy: { createdAt: "desc" }, take: 200 }),
    db.tripRequest.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: TripRequestStatus) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <>
      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Request status">
        {TABS.map((t) => (
          <Link key={t.status} href={`/admin/trip-requests?status=${t.status}`} aria-current={t.status === status ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-sm ${t.status === status ? "bg-brand-700 text-white" : "bg-white ring-1 ring-brand-100 hover:bg-brand-50"}`}>
            {t.label} <span className="opacity-70">({countOf(t.status)})</span>
          </Link>
        ))}
      </nav>

      {requests.length === 0 ? (
        <p className="mt-6 rounded-card bg-white p-8 text-center text-ink/60 shadow-sm">No trip requests here.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {requests.map((r) => {
            const trip = {
              ...r,
              startDate: r.startDate && day(r.startDate),
              endDate: r.endDate && day(r.endDate),
            };
            const phone = r.leadPhone.replace(/\D/g, "");
            const first = r.leadName.split(" ")[0];
            const rows = [
              ["When", describeWhen(trip)],
              ["Who", describeWho(trip)],
              ["Where", describeWhere(trip)],
              ["Interests", describeInterests(trip)],
              ["Hotels", labelOf(hotelLevels, r.hotelLevel)],
              ["Pace", labelOf(tripPaces, r.pace)],
              ["Budget pp", r.budget ? labelOf(tripBudgets, r.budget) : ""],
            ].filter(([, v]) => v);

            return (
              <li key={r.id} className="rounded-card bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-semibold text-brand-700">{r.reference}</p>
                    <p className="mt-1 text-lg font-semibold">
                      {r.leadName}
                      {r.leadCountry && <span className="font-normal text-ink/60"> · {r.leadCountry}</span>}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      <a href={`https://wa.me/${phone}?text=${encodeURIComponent(`Hi ${first}, this is RJ Premier Tours about your trip request ${r.reference}.`)}`}
                        target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#128C7E] hover:underline">
                        <WhatsAppIcon className="size-4" /> {r.leadPhone}
                      </a>
                      <a href={`mailto:${r.leadEmail}?subject=${encodeURIComponent(`Your Sri Lanka trip (${r.reference})`)}`}
                        className="inline-flex items-center gap-1 text-brand-700 hover:underline">
                        <Mail className="size-4" /> {r.leadEmail}
                      </a>
                    </div>
                  </div>
                  <p className="text-sm text-ink/50">Received {received.format(r.createdAt)}</p>
                </div>

                <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  {rows.map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                      <dt className="w-20 shrink-0 text-ink/50">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                {r.notes && <p className="mt-3 rounded-xl bg-sand-50 p-3 text-sm whitespace-pre-line italic text-ink/75">“{r.notes}”</p>}

                <form action={updateTripRequestAction} className="mt-4 flex flex-wrap items-end gap-3 border-t border-brand-50 pt-4">
                  <input type="hidden" name="id" value={r.id} />
                  <label className="text-sm">
                    <span className="block text-ink/60">Status</span>
                    <select name="status" defaultValue={r.status} className="mt-1 rounded-lg bg-white px-3 py-2 ring-1 ring-brand-100">
                      {TABS.map((t) => <option key={t.status} value={t.status}>{t.label}</option>)}
                    </select>
                  </label>
                  <label className="min-w-60 flex-1 text-sm">
                    <span className="block text-ink/60">Private notes</span>
                    <input name="adminNotes" defaultValue={r.adminNotes ?? ""} maxLength={4000} placeholder="Only the RJ team sees this"
                      className="mt-1 w-full rounded-lg px-3 py-2 ring-1 ring-brand-100" />
                  </label>
                  <button className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-900">Save</button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
