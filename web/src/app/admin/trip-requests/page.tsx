import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Mail, Map } from "lucide-react";
import { EmptyState, PageHeader, PanelSkeleton, StatusTabs } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/whatsapp";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { hotelLevels, labelOf, tripBudgets, tripPaces } from "@/config/trip-planner";
import { describeInterests, describeWhen, describeWhere, describeWho } from "@/lib/trip-summary";
import type { TripRequestStatus } from "@/generated/prisma/enums";
import { tripGuestMessage } from "@/lib/booking-messages";
import { getCountry } from "@/config/countries";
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
      <PageHeader title="Trip requests" description="Tailor-made trips from the “Plan my trip” form. Newest first." />
      <Suspense fallback={<PanelSkeleton />}>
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
      <StatusTabs label="Request status" tabs={TABS} current={status} countOf={countOf} href={(st) => `/admin/trip-requests?status=${st}`} />

      {requests.length === 0 ? (
        <EmptyState icon={Map} title="No trip requests here" text="Requests from the Plan my trip form arrive under New." />
      ) : (
        <ul className="mt-6 space-y-4">
          {requests.map((r) => {
            const trip = {
              ...r,
              startDate: r.startDate && day(r.startDate),
              endDate: r.endDate && day(r.endDate),
            };
            const phone = r.leadPhone.replace(/\D/g, "");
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
              <li key={r.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5 transition hover:shadow-md sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-semibold text-brand-700">{r.reference}</p>
                    <p className="mt-1 text-lg font-semibold">
                      {r.leadName}
                      {r.leadCountry && <span className="font-normal text-ink/60"> · {r.leadCountry}</span>}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      <a href={`https://wa.me/${phone}?text=${encodeURIComponent(tripGuestMessage(r.leadName, r.reference, r.country))}`}
                        target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#128C7E] hover:underline">
                        <WhatsAppIcon className="size-4" /> {r.leadPhone}
                      </a>
                      <a href={`mailto:${r.leadEmail}?subject=${encodeURIComponent(`Your ${getCountry(r.country).name} trip (${r.reference})`)}`}
                        className="inline-flex items-center gap-1 text-brand-700 hover:underline">
                        <Mail className="size-4" /> {r.leadEmail}
                      </a>
                    </div>
                  </div>
                  <p className="rounded-md bg-ink/5 px-2 py-0.5 text-xs text-ink/55">Received {received.format(r.createdAt)}</p>
                </div>

                <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  {rows.map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                      <dt className="w-20 shrink-0 text-ink/50">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                {r.notes && <p className="mt-3 rounded-xl bg-sand-50 p-3 ring-1 ring-sand-100 text-sm whitespace-pre-line italic text-ink/75">“{r.notes}”</p>}

                <form action={updateTripRequestAction} className="mt-4 flex flex-wrap items-end gap-3 border-t border-ink/5 pt-4">
                  <input type="hidden" name="id" value={r.id} />
                  <label className="text-sm">
                    <span className="block text-ink/60">Status</span>
                    <select name="status" defaultValue={r.status} className="mt-1 rounded-lg bg-white px-3 py-2 ring-1 ring-ink/10 focus:ring-2 focus:ring-brand-500 focus:outline-none">
                      {TABS.map((t) => <option key={t.status} value={t.status}>{t.label}</option>)}
                    </select>
                  </label>
                  <label className="min-w-60 flex-1 text-sm">
                    <span className="block text-ink/60">Private notes</span>
                    <input name="adminNotes" defaultValue={r.adminNotes ?? ""} maxLength={4000} placeholder="Only the RJ team sees this"
                      className="mt-1 w-full rounded-lg px-3 py-2 ring-1 ring-ink/10 focus:ring-2 focus:ring-brand-500 focus:outline-none" />
                  </label>
                  <button className="rounded-lg bg-brand-950 px-4 py-2 shadow-sm text-sm font-semibold text-white hover:bg-brand-900">Save</button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
