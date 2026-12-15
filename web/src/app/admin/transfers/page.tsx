import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { CarFront, Mail, PlaneLanding, PlaneTakeoff } from "lucide-react";
import { Badge, EmptyState, PageHeader, PanelSkeleton, StatusTabs } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/whatsapp";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { getAirport } from "@/config/transfers";
import { getCountry } from "@/config/countries";
import { transferGuestMessage } from "@/lib/booking-messages";
import type { TransferStatus } from "@/generated/prisma/enums";
import { updateTransferStatusAction } from "./actions";

export const metadata: Metadata = { title: "Airport transfers · Admin" };

const TABS: { status: TransferStatus; label: string }[] = [
  { status: "NEW", label: "New" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "DONE", label: "Done" },
  { status: "CANCELLED", label: "Cancelled" },
];

/** Pickup time in the airport's own time zone, e.g. "Wed 16 Dec, 16:20". */
const whenIn = (timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone });

export default function AdminTransfersPage({ searchParams }: PageProps<"/admin/transfers">) {
  return (
    <>
      <PageHeader title="Airport transfers" description="Requests from the transfer pages. Soonest pickup first, in each airport's local time." />
      <Suspense fallback={<PanelSkeleton />}>
        <TransferList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function TransferList({ searchParams }: { searchParams: PageProps<"/admin/transfers">["searchParams"] }) {
  await requireRole("ADMIN", "/admin/transfers");
  await connection();
  const requested = (await searchParams).status;
  const status = TABS.find((t) => t.status === requested)?.status ?? "NEW";

  const [rows, counts] = await Promise.all([
    db.transferRequest.findMany({
      where: { status },
      orderBy: status === "NEW" || status === "CONFIRMED" ? { pickupAt: "asc" } : { pickupAt: "desc" },
      take: 200,
    }),
    db.transferRequest.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: TransferStatus) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <>
      <StatusTabs label="Transfer status" tabs={TABS} current={status} countOf={countOf} href={(st) => `/admin/transfers?status=${st}`} />

      {rows.length === 0 ? (
        <EmptyState icon={CarFront} title="No transfer requests here" text="Requests from the Mattala and Katunayake pages arrive under New." />
      ) : (
        <ul className="mt-6 space-y-4">
          {rows.map((r) => {
            const airport = getAirport(r.airport);
            const airportName = airport ? `${airport.shortName} (${airport.code})` : r.airport;
            const arriving = r.direction === "from-airport";
            const route = arriving ? `${airportName} → ${r.place}` : `${r.place} → ${airportName}`;
            const phone = r.leadPhone.replace(/\D/g, "");
            const Icon = arriving ? PlaneLanding : PlaneTakeoff;
            const when = whenIn(getCountry(airport?.country).timeZone);
            return (
              <li key={r.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5 transition hover:shadow-md sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2"><span className="font-mono text-xs font-semibold text-brand-700">{r.reference}</span><Badge tone={arriving ? "brand" : "gold"}>{arriving ? "Arrival" : "Departure"}</Badge></p>
                    <p className="mt-1 flex items-center gap-2 text-lg font-semibold"><span className="grid size-8 place-items-center rounded-lg bg-gold-300/25"><Icon className="size-4 text-gold-700" /></span> {route}</p>
                    <p className="text-ink/70">
                      {arriving ? "Lands" : "Pickup"} {when.format(r.pickupAt)}
                      {r.flight && <> · flight <span className="font-mono">{r.flight}</span></>}
                    </p>
                  </div>
                  <p className="text-right">
                    <span className="block text-2xl font-bold tabular-nums text-ink">${r.price.toNumber()}</span>
                    <span className="text-sm text-ink/55">{r.passengers} pax · {r.vehicle}</span>
                  </p>
                </div>

                <div className="mt-3 grid gap-1 text-sm text-ink/75 sm:grid-cols-2">
                  <p><span className="text-ink/50">Guest:</span> {r.leadName}</p>
                  {r.address && <p><span className="text-ink/50">{arriving ? "Drop-off" : "Pickup"}:</span> {r.address}</p>}
                  {r.luggage && <p><span className="text-ink/50">Luggage:</span> {r.luggage}</p>}
                </div>
                {r.notes && <p className="mt-3 rounded-xl bg-sand-50 p-3 ring-1 ring-sand-100 text-sm whitespace-pre-line italic text-ink/75">“{r.notes}”</p>}

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-ink/5 pt-4 text-sm">
                  <a href={`https://wa.me/${phone}?text=${encodeURIComponent(transferGuestMessage({
                    status: r.status, leadName: r.leadName, reference: r.reference, route, when: when.format(r.pickupAt), arriving,
                    flight: r.flight, passengers: r.passengers, vehicle: r.vehicle, price: `US$${r.price.toNumber()}`, address: r.address,
                  }))}`}
                    target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#128C7E] hover:underline">
                    <WhatsAppIcon className="size-4" /> {r.leadPhone}
                  </a>
                  <a href={`mailto:${r.leadEmail}?subject=${encodeURIComponent(`Your airport transfer (${r.reference})`)}`}
                    className="inline-flex items-center gap-1 text-brand-700 hover:underline">
                    <Mail className="size-4" /> {r.leadEmail}
                  </a>
                  <form action={updateTransferStatusAction} className="ml-auto flex items-center gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <select name="status" defaultValue={r.status} aria-label="Status" className="rounded-lg bg-white px-3 py-2 ring-1 ring-ink/10 focus:ring-2 focus:ring-brand-500 focus:outline-none">
                      {TABS.map((t) => <option key={t.status} value={t.status}>{t.label}</option>)}
                    </select>
                    <button className="rounded-lg bg-brand-950 px-4 py-2 shadow-sm font-semibold text-white hover:bg-brand-900">Save</button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
