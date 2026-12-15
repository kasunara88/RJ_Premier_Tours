import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Mail, PlaneLanding, PlaneTakeoff } from "lucide-react";
import { WhatsAppIcon } from "@/components/whatsapp";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { getAirport } from "@/config/transfers";
import type { TransferStatus } from "@/generated/prisma/enums";
import { updateTransferStatusAction } from "./actions";

export const metadata: Metadata = { title: "Airport transfers · Admin" };

const TABS: { status: TransferStatus; label: string }[] = [
  { status: "NEW", label: "New" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "DONE", label: "Done" },
  { status: "CANCELLED", label: "Cancelled" },
];

const when = new Intl.DateTimeFormat("en-GB", {
  weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Colombo",
});

export default function AdminTransfersPage({ searchParams }: PageProps<"/admin/transfers">) {
  return (
    <>
      <h1 className="font-display text-3xl text-brand-700">Airport transfers</h1>
      <p className="mt-1 text-ink/60">Requests from the transfer pages. Soonest pickup first. Times are Sri Lanka time.</p>
      <Suspense fallback={<div className="mt-6 h-64 animate-pulse rounded-card bg-white" />}>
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
      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Transfer status">
        {TABS.map((t) => (
          <Link key={t.status} href={`/admin/transfers?status=${t.status}`} aria-current={t.status === status ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-sm ${t.status === status ? "bg-brand-700 text-white" : "bg-white ring-1 ring-brand-100 hover:bg-brand-50"}`}>
            {t.label} <span className="opacity-70">({countOf(t.status)})</span>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className="mt-6 rounded-card bg-white p-8 text-center text-ink/60 shadow-sm">No transfer requests here.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {rows.map((r) => {
            const airport = getAirport(r.airport);
            const airportName = airport ? `${airport.shortName} (${airport.code})` : r.airport;
            const arriving = r.direction === "from-airport";
            const route = arriving ? `${airportName} → ${r.place}` : `${r.place} → ${airportName}`;
            const phone = r.leadPhone.replace(/\D/g, "");
            const first = r.leadName.trim().split(/\s+/)[0];
            const Icon = arriving ? PlaneLanding : PlaneTakeoff;
            return (
              <li key={r.id} className="rounded-card bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-semibold text-brand-700">{r.reference}</p>
                    <p className="mt-1 flex items-center gap-2 text-lg font-semibold"><Icon className="size-5 text-gold-700" /> {route}</p>
                    <p className="text-ink/70">
                      {arriving ? "Lands" : "Pickup"} {when.format(r.pickupAt)}
                      {r.flight && <> · flight <span className="font-mono">{r.flight}</span></>}
                    </p>
                  </div>
                  <p className="text-right">
                    <span className="block text-2xl font-bold text-brand-900">${r.price.toNumber()}</span>
                    <span className="text-sm text-ink/55">{r.passengers} pax · {r.vehicle}</span>
                  </p>
                </div>

                <div className="mt-3 grid gap-1 text-sm text-ink/75 sm:grid-cols-2">
                  <p><span className="text-ink/50">Guest:</span> {r.leadName}</p>
                  {r.address && <p><span className="text-ink/50">{arriving ? "Drop-off" : "Pickup"}:</span> {r.address}</p>}
                  {r.luggage && <p><span className="text-ink/50">Luggage:</span> {r.luggage}</p>}
                </div>
                {r.notes && <p className="mt-3 rounded-xl bg-sand-50 p-3 text-sm whitespace-pre-line italic text-ink/75">“{r.notes}”</p>}

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-brand-50 pt-4 text-sm">
                  <a href={`https://wa.me/${phone}?text=${encodeURIComponent(`Hi ${first}, this is RJ Premier Tours about your transfer ${r.reference} (${route}, ${when.format(r.pickupAt)}).`)}`}
                    target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#128C7E] hover:underline">
                    <WhatsAppIcon className="size-4" /> {r.leadPhone}
                  </a>
                  <a href={`mailto:${r.leadEmail}?subject=${encodeURIComponent(`Your airport transfer (${r.reference})`)}`}
                    className="inline-flex items-center gap-1 text-brand-700 hover:underline">
                    <Mail className="size-4" /> {r.leadEmail}
                  </a>
                  <form action={updateTransferStatusAction} className="ml-auto flex items-center gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <select name="status" defaultValue={r.status} aria-label="Status" className="rounded-lg bg-white px-3 py-2 ring-1 ring-brand-100">
                      {TABS.map((t) => <option key={t.status} value={t.status}>{t.label}</option>)}
                    </select>
                    <button className="rounded-lg bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-900">Save</button>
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
