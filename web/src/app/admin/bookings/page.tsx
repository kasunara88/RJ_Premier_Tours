import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Check, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/whatsapp";
import { db } from "@/lib/db";
import { releaseExpiredHolds } from "@/lib/bookings";
import { requireRole } from "@/lib/auth-guards";
import { formatDay, formatPrice, formatTime } from "@/lib/format";
import type { BookingStatus } from "@/generated/prisma/enums";
import { cancelBookingAction, confirmBookingAction } from "./actions";

export const metadata: Metadata = { title: "Bookings · Admin" };

const TABS: { status: BookingStatus; label: string }[] = [
  { status: "PENDING", label: "Waiting for confirmation" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "EXPIRED", label: "Expired" },
  { status: "CANCELLED", label: "Cancelled" },
];

export default function AdminBookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  return (
    <>
      <h1 className="font-display text-3xl text-brand-700">Bookings</h1>
      <Suspense fallback={<div className="mt-6 h-64 animate-pulse rounded-card bg-white" />}>
        <BookingsTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function BookingsTable({ searchParams }: { searchParams: PageProps<"/admin/bookings">["searchParams"] }) {
  // Check here, next to the data: layouts render in parallel with pages,
  // so a check in admin/layout.tsx alone does NOT stop this query running.
  await requireRole("ADMIN", "/admin/bookings");
  await connection();
  await releaseExpiredHolds();
  const requested = (await searchParams).status;
  const status = TABS.find((t) => t.status === requested)?.status ?? "PENDING";

  const [bookings, counts] = await Promise.all([
    db.booking.findMany({
      where: { status },
      orderBy: status === "PENDING" ? { holdExpiresAt: "asc" } : { availability: { startsAt: "asc" } },
      take: 200,
      include: { tour: { select: { title: true, timezone: true } }, availability: { select: { startsAt: true } } },
    }),
    db.booking.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: BookingStatus) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <>
      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Booking status">
        {TABS.map((t) => (
          <Link key={t.status} href={`/admin/bookings?status=${t.status}`} aria-current={t.status === status ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-sm ${t.status === status ? "bg-brand-700 text-white" : "bg-white ring-1 ring-brand-100 hover:bg-brand-50"}`}>
            {t.label} <span className="opacity-70">({countOf(t.status)})</span>
          </Link>
        ))}
      </nav>

      {bookings.length === 0 ? (
        <p className="mt-6 rounded-card bg-white p-8 text-center text-ink/60 shadow-sm">No bookings here.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-card bg-white shadow-sm">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-brand-100 text-ink/60">
              <tr>
                <th className="p-3 font-medium">Reference</th>
                <th className="p-3 font-medium">Tour & date</th>
                <th className="p-3 font-medium">Guest</th>
                <th className="p-3 font-medium">Total</th>
                {status === "PENDING" && <th className="p-3 font-medium">Held until</th>}
                <th className="p-3 font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => {
                const tz = b.tour.timezone;
                const phone = b.leadPhone.replace(/\D/g, "");
                return (
                  <tr key={b.id} className="border-b border-brand-50 align-top last:border-0">
                    <td className="p-3 font-mono font-semibold text-brand-700">{b.reference}</td>
                    <td className="p-3">
                      <p className="font-medium">{b.tour.title}</p>
                      <p className="text-ink/60">{formatDay(b.availability.startsAt, tz)} · {formatTime(b.availability.startsAt, tz)}</p>
                    </td>
                    <td className="p-3">
                      <p className="font-medium">{b.leadName}</p>
                      <p className="text-ink/60">{b.adults + b.children} guests{b.leadCountry && ` · ${b.leadCountry}`}</p>
                      <a href={`https://wa.me/${phone}?text=${encodeURIComponent(`Hi ${b.leadName.split(" ")[0]}, this is RJ Premier Tours about your booking ${b.reference}.`)}`}
                        target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-[#128C7E] hover:underline">
                        <WhatsAppIcon className="size-4" /> {b.leadPhone}
                      </a>
                      {b.pickupLocation && <p className="text-ink/60">Pickup: {b.pickupLocation}</p>}
                      {b.specialRequest && <p className="mt-1 max-w-xs text-ink/60 italic">“{b.specialRequest}”</p>}
                    </td>
                    <td className="p-3 font-semibold">{formatPrice(b.total.toNumber(), b.currency)}</td>
                    {status === "PENDING" && (
                      <td className="p-3 text-ink/70">{b.holdExpiresAt && `${formatDay(b.holdExpiresAt, tz)} ${formatTime(b.holdExpiresAt, tz)}`}</td>
                    )}
                    <td className="p-3">
                      <div className="flex justify-end gap-2">
                        {b.status === "PENDING" && (
                          <form action={confirmBookingAction}>
                            <input type="hidden" name="id" value={b.id} />
                            <button className="flex items-center gap-1 rounded-lg bg-palm-600 px-3 py-1.5 font-medium text-white hover:opacity-90">
                              <Check className="size-4" /> Confirm
                            </button>
                          </form>
                        )}
                        {(b.status === "PENDING" || b.status === "CONFIRMED") && (
                          <form action={cancelBookingAction}>
                            <input type="hidden" name="id" value={b.id} />
                            <button className="flex items-center gap-1 rounded-lg px-3 py-1.5 font-medium text-coral-600 ring-1 ring-coral-500/40 hover:bg-coral-500/10">
                              <X className="size-4" /> Cancel
                            </button>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
