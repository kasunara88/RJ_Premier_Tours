"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Minus, Plus, ShieldCheck, Users } from "lucide-react";
import { formatPrice, formatTime, localDateKey } from "@/lib/format";
import { calculatePrice } from "@/lib/pricing";
import type { Departure } from "@/lib/tours";
import { tourEnquiry } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/whatsapp";

type Props = {
  tour: {
    slug: string;
    title: string;
    currency: string;
    basePrice: number;
    childPrice: number | null;
    depositPercent: number | null;
    freeCancelHours: number;
    timezone: string;
    maxGroupSize: number;
    extras: { id: string; name: string; price: number; perGuest: boolean }[];
  };
  departures: Departure[];
};

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export function BookingPanel({ tour, departures }: Props) {
  const tz = tour.timezone;

  // Group departures by local calendar day in the tour's time zone.
  const byDay = useMemo(() => {
    const map = new Map<string, Departure[]>();
    for (const d of departures) {
      const key = localDateKey(new Date(d.startsAt), tz);
      map.set(key, [...(map.get(key) ?? []), d]);
    }
    return map;
  }, [departures, tz]);

  const firstKey = departures[0] ? localDateKey(new Date(departures[0].startsAt), tz) : null;
  const [month, setMonth] = useState(() => (firstKey ? firstKey.slice(0, 7) : null)); // "YYYY-MM"
  const [dayKey, setDayKey] = useState<string | null>(null);
  const [departureId, setDepartureId] = useState<string | null>(null);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [extraIds, setExtraIds] = useState<string[]>([]);

  const departure = departures.find((d) => d.id === departureId) ?? null;
  const guests = adults + children;
  const spotsLeft = departure?.spotsLeft ?? tour.maxGroupSize;
  const tooMany = guests > spotsLeft;

  const adultPrice = departure?.price ?? tour.basePrice;
  const childPrice = tour.childPrice ?? adultPrice;
  const { total, deposit } = calculatePrice({
    adults,
    children,
    adultPrice,
    childPrice: tour.childPrice,
    extras: tour.extras.filter((e) => extraIds.includes(e.id)),
    depositPercent: tour.depositPercent,
  });

  function pickDay(key: string) {
    setDayKey(key);
    const list = byDay.get(key) ?? [];
    setDepartureId(list.length === 1 ? list[0].id : null);
  }

  const checkoutHref = departure
    ? `/checkout?${new URLSearchParams({
        departure: departure.id,
        adults: String(adults),
        children: String(children),
        ...(extraIds.length && { extras: extraIds.join(",") }),
      })}`
    : null;

  if (!departures.length || !month) {
    return (
      <Panel>
        <p className="font-display text-xl text-brand-700">No open dates right now</p>
        <p className="mt-2 text-sm text-ink/60">Message us on WhatsApp and we&apos;ll arrange a private date for you.</p>
        <WhatsAppButton message={tourEnquiry(tour.title)} label="Ask for a date" className="mt-4 w-full" />
      </Panel>
    );
  }

  return (
    <Panel>
      <p className="text-sm text-ink/60">
        from <span className="text-2xl font-semibold text-brand-700">{formatPrice(tour.basePrice, tour.currency)}</span> / adult
      </p>

      {/* Calendar */}
      <h3 className="mt-5 flex items-center gap-2 text-sm font-semibold">
        <CalendarDays className="size-4 text-brand-500" /> Choose a date
      </h3>
      <MonthCalendar month={month} setMonth={setMonth} byDay={byDay} selected={dayKey} onPick={pickDay}
        currency={tour.currency} minMonth={firstKey!.slice(0, 7)}
        maxMonth={localDateKey(new Date(departures.at(-1)!.startsAt), tz).slice(0, 7)} />

      {/* Times */}
      {dayKey && (byDay.get(dayKey)?.length ?? 0) > 0 && (
        <fieldset className="mt-4">
          <legend className="text-sm font-semibold">Start time <span className="font-normal text-ink/50">(local time)</span></legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {byDay.get(dayKey)!.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDepartureId(d.id)}
                aria-pressed={d.id === departureId}
                className={`rounded-lg px-3 py-2 text-sm ring-1 ${
                  d.id === departureId ? "bg-brand-700 text-white ring-brand-700" : "ring-brand-100 hover:bg-brand-50"
                }`}
              >
                {formatTime(new Date(d.startsAt), tz)}
                <span className={`ml-2 text-xs ${d.spotsLeft <= 4 ? "font-semibold text-coral-600" : "opacity-70"}`}>
                  {d.spotsLeft <= 4 ? `${d.spotsLeft} left` : `${d.spotsLeft} spots`}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {/* Guests */}
      <h3 className="mt-5 flex items-center gap-2 text-sm font-semibold">
        <Users className="size-4 text-brand-500" /> Guests
      </h3>
      <div className="mt-2 space-y-2">
        <Stepper label="Adults" hint={formatPrice(adultPrice, tour.currency)} value={adults} min={1} max={spotsLeft - children} onChange={setAdults} />
        <Stepper label="Children" hint={`Age 3–11 · ${formatPrice(childPrice, tour.currency)}`} value={children} min={0} max={spotsLeft - adults} onChange={setChildren} />
      </div>
      {tooMany && <p className="mt-2 text-sm text-coral-600">Only {spotsLeft} spots left on this departure.</p>}

      {/* Extras */}
      {tour.extras.length > 0 && (
        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">Add extras</legend>
          <div className="mt-2 space-y-2">
            {tour.extras.map((e) => (
              <label key={e.id} className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 ring-1 ring-brand-100 has-[:checked]:bg-brand-50 has-[:checked]:ring-brand-500">
                <span className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="accent-brand-700"
                    checked={extraIds.includes(e.id)}
                    onChange={(ev) =>
                      setExtraIds((ids) => (ev.target.checked ? [...ids, e.id] : ids.filter((i) => i !== e.id)))
                    }
                  />
                  {e.name}
                </span>
                <span className="text-sm text-ink/60">
                  +{formatPrice(e.price, tour.currency)}{e.perGuest ? " pp" : ""}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {/* Total */}
      <div className="mt-6 border-t border-brand-100 pt-4">
        <div className="flex items-baseline justify-between">
          <span className="font-semibold">Total</span>
          <span className="text-2xl font-semibold text-brand-700">{formatPrice(total, tour.currency)}</span>
        </div>
        <p className="mt-1 text-right text-xs text-ink/50">Taxes and fees included. No surprises at checkout.</p>
        {deposit && (
          <p className="mt-2 rounded-lg bg-palm-600/10 px-3 py-2 text-sm text-palm-600">
            Reserve now with {formatPrice(deposit, tour.currency)} ({tour.depositPercent}% deposit), pay the rest on the day.
          </p>
        )}
      </div>

      {checkoutHref && !tooMany ? (
        <Link href={checkoutHref} className="mt-4 block rounded-lg bg-coral-500 px-4 py-3.5 text-center font-semibold text-white shadow-sm hover:bg-coral-600">
          Continue to booking
        </Link>
      ) : (
        <button type="button" disabled className="mt-4 w-full cursor-not-allowed rounded-lg bg-coral-500/40 px-4 py-3.5 font-semibold text-white">
          {dayKey ? (tooMany ? "Too many guests" : "Choose a start time") : "Choose a date"}
        </button>
      )}

      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-palm-600">
        <ShieldCheck className="size-4" /> Free cancellation up to {tour.freeCancelHours} hours before
      </p>

      <WhatsAppButton
        variant="outline"
        label="Prefer to chat? Ask on WhatsApp"
        className="mt-4 w-full text-sm"
        message={tourEnquiry(tour.title, {
          date: departure ? `${dayKey} ${formatTime(new Date(departure.startsAt), tz)}` : (dayKey ?? undefined),
          guests,
        })}
      />
    </Panel>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="rounded-card bg-white p-6 shadow-lg ring-1 ring-brand-100/60">{children}</div>;
}

function Stepper({ label, hint, value, min, max, onChange }: {
  label: string; hint: string; value: number; min: number; max: number; onChange: (n: number) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg px-3 py-2 ring-1 ring-brand-100">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-ink/50">{hint}</p>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className="rounded-full p-1.5 ring-1 ring-brand-100 hover:bg-brand-50 disabled:opacity-30">
          <Minus className="size-4" />
        </button>
        <span className="w-5 text-center font-semibold" aria-live="polite">{value}</span>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className="rounded-full p-1.5 ring-1 ring-brand-100 hover:bg-brand-50 disabled:opacity-30">
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function MonthCalendar({ month, setMonth, byDay, selected, onPick, currency, minMonth, maxMonth }: {
  month: string;
  setMonth: (m: string) => void;
  byDay: Map<string, Departure[]>;
  selected: string | null;
  onPick: (key: string) => void;
  currency: string;
  minMonth: string;
  maxMonth: string;
}) {
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // Monday-first
  const title = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, 1)),
  );

  return (
    <div className="mt-2 rounded-lg p-3 ring-1 ring-brand-100">
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Previous month" disabled={month <= minMonth}
          onClick={() => setMonth(shiftMonth(month, -1))} className="rounded p-1 hover:bg-brand-50 disabled:opacity-30">
          <ChevronLeft className="size-5" />
        </button>
        <p className="text-sm font-semibold" aria-live="polite">{title}</p>
        <button type="button" aria-label="Next month" disabled={month >= maxMonth}
          onClick={() => setMonth(shiftMonth(month, 1))} className="rounded p-1 hover:bg-brand-50 disabled:opacity-30">
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs">
        {WEEKDAYS.map((d) => <span key={d} className="py-1 text-ink/40">{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`lead-${i}`} />)}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const key = `${month}-${String(day).padStart(2, "0")}`;
          const list = byDay.get(key);
          const isSelected = key === selected;
          if (!list) {
            return <span key={key} className="py-1.5 text-ink/25">{day}</span>;
          }
          const from = Math.min(...list.map((d) => d.price));
          return (
            <button
              key={key}
              type="button"
              onClick={() => onPick(key)}
              aria-pressed={isSelected}
              aria-label={`${day} ${title}, from ${formatPrice(from, currency)}`}
              className={`flex flex-col items-center rounded-md py-1 leading-tight ${
                isSelected ? "bg-brand-700 text-white" : "bg-brand-50 text-brand-700 hover:bg-brand-100"
              }`}
            >
              <span className="font-semibold">{day}</span>
              <span className={`text-[10px] ${isSelected ? "text-white/80" : "text-ink/50"}`}>{formatPrice(Math.round(from), currency)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
