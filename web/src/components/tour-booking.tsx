"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  AlertCircle, ArrowLeft, ArrowRight, CalendarDays, Check, Clock, Loader2, Minus, Plus, ShieldCheck, Sparkles, X,
} from "lucide-react";
import { requestBooking, type SheetBookingResult } from "@/app/(site)/tours/[slug]/actions";
import { CopyButton } from "@/components/copy-button";
import { WhatsAppButton } from "@/components/whatsapp";
import { formatDay, formatTime, localDateKey } from "@/lib/format";
import { ChargedIn, useMoney } from "@/components/currency";
import { calculatePrice } from "@/lib/pricing";
import type { Departure } from "@/lib/tours";
import { tourEnquiry } from "@/lib/whatsapp";
import { OPEN_BOOKING_EVENT } from "@/lib/booking-events";
import { timeLabelFor } from "@/config/countries";

export type BookingTour = {
  slug: string;
  title: string;
  currency: string;
  basePrice: number;
  childPrice: number | null;
  /** Private tours: [1 guest, 2 guests, ...]. Empty = per person. */
  groupPrices: number[];
  depositPercent: number | null;
  freeCancelHours: number;
  timezone: string;
  /** Country code of the tour's place, e.g. "LK" or "JP". */
  country: string;
  maxGroupSize: number;
  extras: { id: string; name: string; price: number; perGuest: boolean }[];
};

type Props = {
  tour: BookingTour;
  departures: Departure[];
  /** Prefill for signed-in travellers. */
  defaults: { name: string | null; email: string | null };
};

type Step = "when" | "you" | "done";
type Contact = { leadName: string; leadPhone: string; leadEmail: string };


/**
 * Booking without leaving the tour page: a summary card (desktop), a floating
 * "Book" pill (phones) and one sheet with three short steps.
 */
export function TourBooking({ tour, departures, defaults }: Props) {
  const tz = tour.timezone;
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Departures grouped by local calendar day (in the tour's time zone).
  const days = useMemo(() => {
    const map = new Map<string, Departure[]>();
    for (const d of departures) {
      const key = localDateKey(new Date(d.startsAt), tz);
      map.set(key, [...(map.get(key) ?? []), d]);
    }
    return [...map.entries()].map(([key, list]) => ({
      key,
      list,
      from: Math.min(...list.map((d) => d.price)),
      spots: Math.max(...list.map((d) => d.spotsLeft)),
    }));
  }, [departures, tz]);

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("when");
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [dayKey, setDayKey] = useState<string | null>(days[0]?.key ?? null);
  const [departureId, setDepartureId] = useState<string | null>(days[0]?.list.length === 1 ? days[0].list[0].id : null);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [contact, setContact] = useState<Contact>({ leadName: defaults.name ?? "", leadPhone: "", leadEmail: defaults.email ?? "" });
  const [problem, setProblem] = useState<Extract<SheetBookingResult, { ok: false }> | null>(null);
  const [done, setDone] = useState<Extract<SheetBookingResult, { ok: true }> | null>(null);
  const [pending, startTransition] = useTransition();

  const day = days.find((d) => d.key === dayKey) ?? null;
  const departure = departures.find((d) => d.id === departureId) ?? null;
  const guests = adults + children;
  const isPrivate = tour.groupPrices.length > 0;
  const spotsLeft = departure?.spotsLeft ?? Math.min(tour.maxGroupSize, day?.spots ?? tour.maxGroupSize);
  const tooMany = guests > spotsLeft;
  const adultPrice = departure?.price ?? day?.from ?? tour.basePrice;
  const { total, deposit } = calculatePrice({
    adults,
    children,
    adultPrice,
    childPrice: tour.childPrice,
    groupPrices: tour.groupPrices,
    extras: tour.extras.filter((e) => extraIds.includes(e.id)),
    depositPercent: tour.depositPercent,
  });
  const shownTotal = useCountUp(total);
  const money = useMoney();

  // The sheet can be opened from anywhere on the page (header "Book now").
  useEffect(() => {
    const onOpen = (e: Event) => {
      e.preventDefault(); // tells the sender a sheet opened
      openSheet();
    };
    window.addEventListener(OPEN_BOOKING_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_BOOKING_EVENT, onOpen);
  });

  // Keep the page behind still while the sheet is open.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [open]);

  // Move focus to each step's heading so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (open) headingRef.current?.focus({ preventScroll: true });
  }, [step, open]);

  function openSheet(key?: string) {
    if (key) pickDay(key);
    dialogRef.current?.showModal();
    setOpen(true);
  }

  function closeSheet() {
    dialogRef.current?.close();
  }

  function onClosed() {
    setOpen(false);
    if (step === "done") {
      // Start fresh next time, with up-to-date seat counts.
      setStep("when");
      setDone(null);
      router.refresh();
    }
  }

  function go(next: Step, direction: "fwd" | "back") {
    setDir(direction);
    setStep(next);
  }

  function pickDay(key: string) {
    setDayKey(key);
    const list = days.find((d) => d.key === key)?.list ?? [];
    setDepartureId(list.length === 1 ? list[0].id : null);
    setProblem(null);
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!departure) return;
    const website = String(new FormData(e.currentTarget).get("website") ?? "");
    startTransition(async () => {
      const res = await requestBooking({
        departure: departure.id, adults, children, extras: extraIds, ...contact, website,
      });
      if (res.ok) {
        setProblem(null);
        setDone(res);
        go("done", "fwd");
      } else {
        setProblem(res);
        if (res.dateProblem) router.refresh(); // fresh seat counts for another try
      }
    });
  }

  const when = departure ? `${formatDay(new Date(departure.startsAt), tz)} at ${formatTime(new Date(departure.startsAt), tz)}` : null;
  const freeUntil = departure ? freeCancelUntil(departure.startsAt, tour.freeCancelHours, tz) : null;
  const price = (n: number) => money.format(n, tour.currency);

  if (!days.length) {
    return (
      <div className="rounded-card bg-white p-6 shadow-lg ring-1 ring-brand-100/60">
        <p className="text-xl font-bold text-brand-900">No open dates right now</p>
        <p className="mt-2 text-sm text-ink/60">Message us on WhatsApp and we&apos;ll arrange a private date for you.</p>
        <WhatsAppButton country={tour.country} message={tourEnquiry(tour.title)} label="Ask for a date" className="mt-4 w-full rounded-full!" />
      </div>
    );
  }

  return (
    <>
      {/* Summary card (beside the tour on desktop, in the page flow on phones) */}
      <div className="rounded-card bg-white p-6 shadow-lg shadow-brand-900/5 ring-1 ring-brand-100/60">
        <p className="text-sm text-ink/60">
          from <span className="text-3xl font-bold text-brand-900">{price(tour.basePrice)}</span> / {isPrivate ? "group" : "person"}
        </p>
        {isPrivate && <GroupPriceList prices={tour.groupPrices} max={tour.maxGroupSize} price={price} />}
        <p className="mt-4 text-sm font-semibold">Next dates</p>
        <ul className="mt-2 grid grid-cols-4 gap-2">
          {days.slice(0, 4).map((d) => {
            const label = dayLabel(d.key);
            return (
              <li key={d.key}>
                <button type="button" onClick={() => openSheet(d.key)} aria-label={`Book ${label.full}, from ${price(d.from)}`}
                  className="flex w-full flex-col items-center rounded-2xl py-2 ring-1 ring-brand-100 transition hover:-translate-y-0.5 hover:bg-brand-50 hover:ring-brand-500/50">
                  <span className="text-[11px] font-medium uppercase text-ink/50">{label.weekday}</span>
                  <span className="text-lg font-bold leading-tight text-brand-900">{label.day}</span>
                  <span className="text-[11px] text-ink/50">{label.month}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <button type="button" onClick={() => openSheet()}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-coral-500 px-5 py-3.5 font-semibold text-white shadow-lg shadow-coral-600/20 transition hover:bg-coral-600">
          <CalendarDays className="size-5" /> Check availability
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-palm-600">
          <ShieldCheck className="size-4" /> Pay nothing now · free cancellation up to {tour.freeCancelHours}h before
        </p>
        <WhatsAppButton country={tour.country} variant="outline" label="Prefer to chat? Ask on WhatsApp" message={tourEnquiry(tour.title)}
          className="mt-4 w-full rounded-full! text-sm" />
      </div>

      {/* Phones: a floating pill keeps booking one tap away */}
      <div className={`fixed inset-x-4 bottom-4 z-30 transition duration-300 lg:hidden ${open ? "pointer-events-none translate-y-24 opacity-0" : ""}`}>
        <div className="flex items-center justify-between gap-3 rounded-full bg-brand-950/95 py-2 pr-2 pl-5 text-white shadow-2xl shadow-brand-950/40 ring-1 ring-white/10 backdrop-blur motion-safe:animate-[pill-in_600ms_cubic-bezier(0.22,1,0.36,1)_both]">
          <p className="text-sm leading-tight text-white/70">
            from <span className="block text-lg font-bold text-white">{price(tour.basePrice)}</span>
          </p>
          <button type="button" onClick={() => openSheet()}
            className="flex items-center gap-2 rounded-full bg-coral-500 px-6 py-3 font-semibold transition hover:bg-coral-600">
            Book <ArrowRight className="size-4" />
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="booking-step-title"
        onClose={onClosed}
        onClick={(e) => e.target === e.currentTarget && !pending && closeSheet()}
        className={"m-0 mt-auto max-h-[92dvh] w-full max-w-none rounded-t-3xl bg-white p-0 text-ink shadow-2xl backdrop:bg-brand-950/55 backdrop:backdrop-blur-sm open:animate-[sheet-up_320ms_cubic-bezier(0.22,1,0.36,1)] sm:mt-0 sm:ml-auto sm:h-dvh sm:max-h-none sm:w-[460px] sm:rounded-none sm:open:animate-[sheet-in_300ms_cubic-bezier(0.22,1,0.36,1)]"}
      >
        <div className="flex h-full max-h-[92dvh] flex-col sm:max-h-none">
          {/* Header: progress + close */}
          <div className="flex items-center gap-3 border-b border-ink/5 px-5 py-3">
            {step === "you" ? (
              <button type="button" onClick={() => go("when", "back")} aria-label="Back to date and guests"
                className="flex size-10 items-center justify-center rounded-full transition hover:bg-sand-50">
                <ArrowLeft className="size-5" />
              </button>
            ) : <span className="size-10" aria-hidden />}
            <ol className="flex flex-1 items-center justify-center gap-2" aria-label="Booking progress">
              {(["when", "you", "done"] as const).map((s, i) => {
                const at = ["when", "you", "done"].indexOf(step);
                return (
                  <li key={s} aria-current={s === step ? "step" : undefined}
                    className={`h-1.5 rounded-full transition-all duration-500 ${i === at ? "w-10 bg-coral-500" : i < at ? "w-5 bg-brand-700" : "w-5 bg-ink/10"}`}>
                    <span className="sr-only">Step {i + 1} of 3</span>
                  </li>
                );
              })}
            </ol>
            <button type="button" onClick={closeSheet} aria-label="Close booking" disabled={pending}
              className="flex size-10 items-center justify-center rounded-full transition hover:bg-sand-50 disabled:opacity-40">
              <X className="size-5" />
            </button>
          </div>

          <div key={step}
            className={`flex min-h-0 flex-1 flex-col ${dir === "fwd" ? "motion-safe:animate-[step-in_380ms_cubic-bezier(0.22,1,0.36,1)_both]" : "motion-safe:animate-[step-back_380ms_cubic-bezier(0.22,1,0.36,1)_both]"}`}>
            {step === "when" && (
              <>
                <div className="flex-1 space-y-7 overflow-y-auto px-5 py-5">
                  <div>
                    <h2 id="booking-step-title" ref={headingRef} tabIndex={-1} className="text-2xl font-bold text-brand-900 outline-none">When &amp; who?</h2>
                    <p className="mt-1 text-sm text-ink/60">{tour.title}</p>
                  </div>

                  {/* Day strip */}
                  <div role="group" aria-label="Choose a date">
                    <p className="flex items-center gap-2 text-sm font-semibold"><CalendarDays className="size-4 text-brand-500" /> Date</p>
                    <DayStrip isPrivate={isPrivate} days={days} selected={dayKey} onPick={pickDay} price={price} />
                  </div>

                  {/* Times */}
                  {day && (
                    <div role="group" aria-label="Choose a start time">
                      <p className="flex items-center gap-2 text-sm font-semibold">
                        <Clock className="size-4 text-brand-500" /> Start time <span className="font-normal text-ink/50">({timeLabelFor(tz)})</span>
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {day.list.map((d) => {
                          const on = d.id === departureId;
                          return (
                            <button key={d.id} type="button" onClick={() => { setDepartureId(d.id); setProblem(null); }} aria-pressed={on}
                              className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ring-1 transition ${
                                on ? "bg-brand-700 text-white ring-brand-700" : "ring-brand-100 hover:ring-brand-500/50"
                              }`}>
                              {on && <Check className="size-4" />}
                              {formatTime(new Date(d.startsAt), tz)}
                              {isPrivate ? (
                                <span className="text-xs font-medium opacity-60">Private</span>
                              ) : (
                                <span className={`text-xs font-medium ${d.spotsLeft <= 4 ? (on ? "text-gold-300" : "text-coral-600") : "opacity-60"}`}>
                                  {d.spotsLeft <= 4 ? `${d.spotsLeft} left` : `${d.spotsLeft} spots`}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Guests */}
                  <div role="group" aria-label="Guests" className="grid grid-cols-2 gap-3">
                    <Counter label="Adults" hint={isPrivate ? "Private group" : price(adultPrice)} value={adults} min={1} max={Math.max(1, spotsLeft - children)} onChange={setAdults} />
                    <Counter label="Children" hint={isPrivate ? "Age 3–11" : `Age 3–11 · ${price(tour.childPrice ?? adultPrice)}`} value={children} min={0}
                      max={Math.max(0, spotsLeft - adults)} onChange={setChildren} />
                  </div>
                  {tooMany && (
                    <p className="-mt-4 text-sm text-coral-600">
                      {isPrivate
                        ? `This private tour takes up to ${spotsLeft} guests. Bigger group? Message us on WhatsApp.`
                        : `Only ${spotsLeft} spots left on this departure. Fewer guests, or another date?`}
                    </p>
                  )}

                  {/* Extras */}
                  {tour.extras.length > 0 && (
                    <div role="group" aria-label="Extras">
                      <p className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="size-4 text-brand-500" /> Make it special <span className="font-normal text-ink/50">(optional)</span></p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {tour.extras.map((e) => {
                          const on = extraIds.includes(e.id);
                          return (
                            <button key={e.id} type="button" aria-pressed={on}
                              onClick={() => setExtraIds((ids) => (on ? ids.filter((i) => i !== e.id) : [...ids, e.id]))}
                              className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium ring-1 transition ${
                                on ? "bg-gold-300/40 text-brand-950 ring-gold-500" : "ring-brand-100 hover:ring-brand-500/50"
                              }`}>
                              {on ? <Check className="size-4" /> : <Plus className="size-4" />}
                              {e.name}
                              <span className="text-ink/55">+{price(e.price)}{e.perGuest ? " pp" : ""}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-ink/5 px-5 py-4">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs text-ink/55">Total for {guests} {guests === 1 ? "guest" : "guests"}</p>
                      <p className="text-2xl font-bold tabular-nums text-brand-900" aria-live="polite">{price(shownTotal)}</p>
                    </div>
                    <button type="button" onClick={() => go("you", "fwd")} disabled={!departure || tooMany}
                      className="flex items-center gap-2 rounded-full bg-coral-500 px-6 py-3.5 font-semibold text-white transition hover:bg-coral-600 disabled:cursor-not-allowed disabled:bg-coral-500/40">
                      {!departure ? "Pick a time" : tooMany ? "Too many guests" : <>Next <ArrowRight className="size-4" /></>}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-ink/50">
                    Taxes and fees included.{deposit ? ` Reserve with a ${price(deposit)} deposit, pay the rest on the day.` : " Nothing to pay today."}
                  </p>
                  <ChargedIn amount={total} currency={tour.currency} className="mt-0.5" />
                </div>
              </>
            )}

            {step === "you" && departure && (
              <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
                <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
                  <div>
                    <h2 id="booking-step-title" ref={headingRef} tabIndex={-1} className="text-2xl font-bold text-brand-900 outline-none">Who&apos;s the lead traveller?</h2>
                    <p className="mt-1 text-sm text-ink/60">Just three details. Pickup and anything else we sort out together on WhatsApp.</p>
                  </div>

                  <button type="button" onClick={() => go("when", "back")}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl bg-sand-50 px-4 py-3 text-left ring-1 ring-ink/5 transition hover:ring-brand-500/40">
                    <span className="text-sm">
                      <span className="block font-semibold text-brand-900">{when}</span>
                      <span className="text-ink/60">{guests} {guests === 1 ? "guest" : "guests"}{extraIds.length ? ` · ${extraIds.length} extra${extraIds.length > 1 ? "s" : ""}` : ""} · {price(total)}</span>
                    </span>
                    <span className="text-sm font-semibold text-brand-700">Change</span>
                  </button>

                  {problem?.message && (
                    <div role="alert" className="flex gap-2 rounded-2xl bg-coral-500/10 p-3 text-sm text-coral-600">
                      <AlertCircle className="mt-0.5 size-4 shrink-0" />
                      <span>
                        {problem.message}{" "}
                        {problem.dateProblem && (
                          <button type="button" onClick={() => go("when", "back")} className="font-semibold underline">Choose another date</button>
                        )}
                      </span>
                    </div>
                  )}

                  {/* Honeypot for spam bots. display:none so browser autofill never fills it
                      (an off-screen "Website" box got autofilled and blocked real bookings). */}
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

                  <Field id="leadName" label="Full name" value={contact.leadName} error={problem?.errors?.leadName}
                    onChange={(v) => setContact((c) => ({ ...c, leadName: v }))} input={{ autoComplete: "name" }} />
                  <Field id="leadPhone" label="WhatsApp number" hint="With country code, e.g. +44 7700 900123" value={contact.leadPhone}
                    error={problem?.errors?.leadPhone} onChange={(v) => setContact((c) => ({ ...c, leadPhone: v }))}
                    input={{ type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "+" }} />
                  <Field id="leadEmail" label="Email" hint="For your booking details" value={contact.leadEmail} error={problem?.errors?.leadEmail}
                    onChange={(v) => setContact((c) => ({ ...c, leadEmail: v }))} input={{ type: "email", autoComplete: "email" }} />
                </div>

                <div className="border-t border-ink/5 px-5 py-4">
                  <button type="submit" disabled={pending}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-coral-500 px-5 py-4 text-lg font-semibold text-white shadow-lg shadow-coral-600/20 transition hover:bg-coral-600 disabled:opacity-70">
                    {pending ? <><Loader2 className="size-5 animate-spin" /> Holding your seats…</> : "Request booking · pay nothing now"}
                  </button>
                  <p className="mt-2 text-center text-xs leading-relaxed text-ink/55">
                    We hold your seats while we confirm on WhatsApp.{" "}
                    {freeUntil ? `Free cancellation until ${freeUntil} (${timeLabelFor(tz)}).` : "This tour starts soon, so free cancellation no longer applies."}
                  </p>
                </div>
              </form>
            )}

            {step === "done" && done && (
              <div className="flex-1 overflow-y-auto px-6 py-8 text-center">
                <DrawnTick />
                <h2 id="booking-step-title" ref={headingRef} tabIndex={-1} className="mt-5 text-3xl font-bold text-brand-900 outline-none">
                  Your seats are held!
                </h2>
                <p className="mx-auto mt-2 max-w-xs text-ink/65">
                  {when} · {guests} {guests === 1 ? "guest" : "guests"}. One last tap: send it to us on WhatsApp and we&apos;ll confirm.
                </p>

                <div className="mx-auto mt-6 flex max-w-xs items-center justify-between gap-3 rounded-2xl bg-sand-50 px-4 py-3 ring-1 ring-ink/5">
                  <span className="text-left">
                    <span className="block text-xs text-ink/50">Booking reference</span>
                    <span className="font-mono text-lg font-bold tracking-wider text-brand-900">{done.reference}</span>
                  </span>
                  <CopyButton value={done.reference} label="Copy" />
                </div>

                <WhatsAppButton country={tour.country} message={done.whatsappMessage} label="Confirm on WhatsApp"
                  className="mt-6 w-full rounded-full! py-4! text-lg shadow-lg shadow-[#25D366]/25" />
                {done.holdUntil && (
                  <p className="mt-3 text-sm text-ink/55">Seats held until {done.holdUntil} ({timeLabelFor(tz)}).</p>
                )}

                <div className="mt-6 flex flex-col items-center gap-2">
                  <Link href={done.bookingUrl} className="font-semibold text-brand-700 hover:underline">View booking details</Link>
                  <button type="button" onClick={closeSheet} className="text-sm text-ink/55 hover:text-ink">Back to the tour</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}

/** Sideways strip of open days, each with its lowest price and a low-seats hint. */
function DayStrip({ days, selected, onPick, price, isPrivate }: {
  days: { key: string; from: number; spots: number }[];
  isPrivate: boolean;
  selected: string | null;
  onPick: (key: string) => void;
  price: (n: number) => string;
}) {
  const stripRef = useRef<HTMLDivElement>(null);

  // Keep the chosen day in view (e.g. when opened from "Next dates").
  useEffect(() => {
    const el = stripRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    el?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [selected]);

  return (
    <div ref={stripRef} className="-mx-5 mt-2 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 pt-1 pb-3 [scrollbar-width:thin]">
      {days.map((d, i) => {
        const label = dayLabel(d.key);
        const on = d.key === selected;
        const newMonth = i === 0 || days[i - 1].key.slice(0, 7) !== d.key.slice(0, 7);
        return (
          <div key={d.key} className="flex shrink-0 snap-start flex-col">
            <span className={`mb-1 h-4 text-[11px] font-semibold uppercase tracking-wide text-ink/45 ${newMonth ? "" : "invisible"}`}>{label.monthLong}</span>
            <button type="button" onClick={() => onPick(d.key)} aria-pressed={on} aria-label={`${label.full}, from ${price(d.from)}`}
              className={`flex w-[4.5rem] flex-col items-center rounded-2xl py-2.5 ring-1 transition duration-200 ${
                on ? "scale-105 bg-brand-700 text-white shadow-lg shadow-brand-700/30 ring-brand-700" : "bg-white ring-brand-100 hover:ring-brand-500/50"
              }`}>
              <span className={`text-[11px] font-medium uppercase ${on ? "text-white/70" : "text-ink/50"}`}>{label.weekday}</span>
              <span className="text-xl font-bold leading-tight">{label.day}</span>
              <span className={`text-xs font-medium ${on ? "text-white/85" : "text-ink/60"}`}>{price(d.from)}</span>
              {!isPrivate && d.spots <= 4 && <span className={`mt-0.5 text-[10px] font-semibold ${on ? "text-gold-300" : "text-coral-600"}`}>{d.spots} left</span>}
            </button>
          </div>
        );
      })}
    </div>
  );
}

function Counter({ label, hint, value, min, max, onChange }: {
  label: string; hint: string; value: number; min: number; max: number; onChange: (n: number) => void;
}) {
  return (
    <div className="rounded-2xl px-3 py-3 ring-1 ring-brand-100">
      <p className="text-sm font-semibold">{label}</p>
      <p className="truncate text-xs text-ink/50">{hint}</p>
      <div className="mt-2 flex items-center justify-between">
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)}
          className="flex size-9 items-center justify-center rounded-full ring-1 ring-brand-100 transition hover:bg-brand-50 active:scale-90 disabled:opacity-30">
          <Minus className="size-4" />
        </button>
        <span key={value} className="text-lg font-bold tabular-nums motion-safe:animate-[pop_250ms_ease-out]" aria-live="polite">{value}</span>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)}
          className="flex size-9 items-center justify-center rounded-full ring-1 ring-brand-100 transition hover:bg-brand-50 active:scale-90 disabled:opacity-30">
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

function Field({ id, label, hint, value, error, onChange, input }: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
  input: React.InputHTMLAttributes<HTMLInputElement>;
}) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      <input id={id} name={id} required value={value} onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error} aria-describedby={describedBy} {...input}
        className={`mt-1.5 w-full rounded-2xl px-4 py-3 outline-none ring-1 transition placeholder:text-ink/40 focus:ring-2 ${
          error ? "ring-coral-500 focus:ring-coral-500" : "ring-brand-100 hover:ring-brand-500/50 focus:ring-brand-500"
        }`} />
      {error ? <p id={`${id}-error`} className="mt-1 text-xs text-coral-600">{error}</p>
        : hint && <p id={`${id}-hint`} className="mt-1 text-xs text-ink/50">{hint}</p>}
    </div>
  );
}

/** A tick that draws itself inside a ring that pops in. */
function DrawnTick() {
  return (
    <svg viewBox="0 0 80 80" className="mx-auto size-20 text-palm-600 motion-safe:animate-[pop_500ms_cubic-bezier(0.34,1.56,0.64,1)_both]" aria-hidden>
      <circle cx="40" cy="40" r="36" fill="currentColor" opacity="0.12" />
      <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="4" pathLength={1}
        className="[stroke-dasharray:1] motion-safe:[stroke-dashoffset:1] motion-safe:animate-[draw_600ms_ease-out_150ms_forwards]" />
      <path d="M25 41 l10 10 l20 -22" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength={1}
        className="[stroke-dasharray:1] motion-safe:[stroke-dashoffset:1] motion-safe:animate-[draw_400ms_ease-out_650ms_forwards]" />
    </svg>
  );
}

/** Animates a number from its last value to the new one (instant with reduced motion). */
function useCountUp(value: number) {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);

  useEffect(() => {
    const from = fromRef.current;
    fromRef.current = value;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = reduce ? 1 : Math.min(1, (now - start) / 450);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(t === 1 ? value : Math.round(from + (value - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return shown;
}

/** "2026-12-22" → parts for the day buttons (the key is already a local date). */
function dayLabel(key: string) {
  const date = new Date(`${key}T12:00:00Z`);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(date);
  return {
    weekday: f({ weekday: "short" }),
    day: f({ day: "numeric" }),
    month: f({ month: "short" }),
    monthLong: f({ month: "long" }),
    full: f({ weekday: "long", day: "numeric", month: "long" }),
  };
}

/** "Mon 21 Dec, 08:00" while free cancellation is still open for this departure, otherwise null. */
function freeCancelUntil(startsAt: string, hours: number, tz: string) {
  const cancelBy = new Date(new Date(startsAt).getTime() - hours * 3_600_000);
  if (cancelBy.getTime() <= Date.now()) return null;
  return `${formatDay(cancelBy, tz)}, ${formatTime(cancelBy, tz)}`;
}

/** "1 guest $199 · 2 guests $251 · 3–4 guests $294" for private tours. */
function GroupPriceList({ prices, max, price }: { prices: number[]; max: number; price: (n: number) => string }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-1.5 text-xs" aria-label="Price for your whole group">
      {prices.map((p, i) => {
        const n = i + 1;
        const last = i === prices.length - 1;
        const label = last && max > n ? (n === 1 ? `1–${max} guests` : `${n}–${max} guests`) : `${n} guest${n === 1 ? "" : "s"}`;
        return (
          <li key={n} className="rounded-full bg-sand-50 px-2.5 py-1 text-ink/70 ring-1 ring-brand-100">
            {label} <span className="font-semibold text-brand-900">{price(p)}</span>
          </li>
        );
      })}
    </ul>
  );
}
