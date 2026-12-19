"use client";

import { useState, useTransition } from "react";
import { CalendarOff, CheckCircle2, ChevronLeft, ChevronRight, CircleAlert, Loader2 } from "lucide-react";
import { blockDatesAction, type BlockResult } from "@/app/admin/blocked-dates/actions";
import { BLOCK_MONTHS_AHEAD, blockReasons, type BlockReason } from "@/config/blocked-dates";

type Group = {
  code: string;
  name: string;
  flag: string;
  scope: string;
  today: string; // YYYY-MM-DD in that country
  tours: { scope: string; title: string }[];
};

type Props = {
  groups: Group[];
  blocked: { scope: string; day: string }[];
  booked: { scopes: string[]; day: string }[];
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Pick a tour, tap the days, block them. */
export function BlockDatesForm({ groups, blocked, booked }: Props) {
  const [scope, setScope] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [reason, setReason] = useState<BlockReason>("viator");
  const [note, setNote] = useState("");
  const [result, setResult] = useState<BlockResult | null>(null);
  const [pending, startTransition] = useTransition();

  const group = groups.find((g) => g.scope === scope || g.tours.some((t) => t.scope === scope));
  const today = group?.today ?? groups[0]?.today ?? "";
  const [offset, setOffset] = useState(0); // months from today's month

  // A tour is also blocked on days its whole country is blocked.
  const isBlocked = (day: string) => blocked.some((b) => b.day === day && (b.scope === scope || b.scope === group?.scope));
  const bookingsOn = (day: string) => booked.filter((b) => b.day === day && b.scopes.includes(scope)).length;

  function chooseScope(next: string) {
    setScope(next);
    setPicked([]);
    setResult(null);
  }

  function toggle(day: string) {
    setResult(null);
    setPicked((p) => (p.includes(day) ? p.filter((d) => d !== day) : [...p, day]));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await blockDatesAction({ target: scope, dates: picked, reason, note });
      setResult(res);
      if (res.ok) {
        setPicked([]);
        setNote("");
      }
    });
  }

  const [y, m] = today.split("-").map(Number);
  const month = new Date(Date.UTC(y, m - 1 + offset, 1));
  const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(month);
  const blanks = (month.getUTCDay() + 6) % 7; // weeks start on Monday
  const length = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate();
  const days = Array.from({ length }, (_, i) => `${month.toISOString().slice(0, 8)}${String(i + 1).padStart(2, "0")}`);

  return (
    <form onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
      <label htmlFor="block-scope" className="block text-sm font-semibold text-ink">Which tour?</label>
      <select id="block-scope" required value={scope} onChange={(e) => chooseScope(e.target.value)} disabled={pending}
        className="mt-2 w-full rounded-xl bg-white px-3 py-2.5 text-sm ring-1 ring-ink/15 outline-none focus:ring-2 focus:ring-brand-500">
        <option value="" disabled>Choose a tour</option>
        {groups.map((g) => (
          <optgroup key={g.code} label={`${g.flag} ${g.name}`}>
            <option value={g.scope}>All tours in {g.name}</option>
            {g.tours.map((t) => <option key={t.scope} value={t.scope}>{t.title}</option>)}
          </optgroup>
        ))}
      </select>

      <fieldset disabled={!scope || pending} className="mt-5 transition disabled:opacity-40">
        <legend className="text-sm font-semibold text-ink">Which days?</legend>
        <div className="mt-2 flex items-center justify-between">
          <button type="button" onClick={() => setOffset(offset - 1)} disabled={offset === 0} aria-label="Previous month"
            className="rounded-lg p-2 text-ink/60 hover:bg-ink/5 disabled:opacity-30"><ChevronLeft className="size-5" /></button>
          <p aria-live="polite" className="text-sm font-semibold text-brand-900">{monthLabel}</p>
          <button type="button" onClick={() => setOffset(offset + 1)} disabled={offset >= BLOCK_MONTHS_AHEAD} aria-label="Next month"
            className="rounded-lg p-2 text-ink/60 hover:bg-ink/5 disabled:opacity-30"><ChevronRight className="size-5" /></button>
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((w) => <span key={w} aria-hidden className="py-1 text-[11px] font-medium text-ink/45">{w}</span>)}
          {days.map((day, i) => {
            const on = picked.includes(day);
            const off = isBlocked(day);
            const n = bookingsOn(day);
            const label = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
            return (
              <button key={day} type="button" onClick={() => toggle(day)} disabled={day < today || off} aria-pressed={on}
                aria-label={`${label}${off ? ", already blocked" : ""}${n ? `, ${n} booking${n === 1 ? "" : "s"}` : ""}`}
                style={i === 0 ? { gridColumnStart: blanks + 1 } : undefined}
                className={`relative grid h-11 place-items-center rounded-lg text-sm tabular-nums transition ${
                  on ? "bg-coral-500 font-bold text-white"
                    : off ? "bg-ink/10 text-ink/50 line-through"
                      : day < today ? "text-ink/25" : "font-medium text-ink hover:bg-brand-50"
                }`}>
                {i + 1}
                {n > 0 && <span aria-hidden className={`absolute bottom-1.5 size-1.5 rounded-full ${on ? "bg-white" : "bg-palm-600"}`} />}
              </button>
            );
          })}
        </div>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/60">
          <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-coral-500" /> Picked</span>
          <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-ink/10" /> Already blocked</span>
          <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-palm-600" /> Has a booking on our site</span>
        </p>
      </fieldset>

      <fieldset disabled={pending} className="mt-5">
        <legend className="text-sm font-semibold text-ink">Why?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {(Object.entries(blockReasons) as [BlockReason, string][]).map(([key, label]) => (
            <label key={key} className="cursor-pointer rounded-lg px-3 py-2 text-sm font-medium ring-1 ring-ink/15 transition has-checked:bg-brand-700 has-checked:text-white has-checked:ring-brand-700 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-500">
              <input type="radio" name="reason" value={key} checked={reason === key} onChange={() => setReason(key)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
        <label htmlFor="block-note" className="mt-4 block text-sm font-semibold text-ink">Note <span className="font-normal text-ink/50">(optional, only your team sees it)</span></label>
        <input id="block-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="e.g. Viator booking number"
          className="mt-2 w-full rounded-xl px-3 py-2.5 text-sm ring-1 ring-ink/15 outline-none focus:ring-2 focus:ring-brand-500" />
      </fieldset>

      <button disabled={!scope || !picked.length || pending}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-coral-500 px-4 py-3 font-semibold text-white transition hover:bg-coral-600 disabled:bg-ink/10 disabled:text-ink/50">
        {pending ? <Loader2 className="size-5 animate-spin" /> : <CalendarOff className="size-5" />}
        {picked.length ? `Block ${picked.length} day${picked.length === 1 ? "" : "s"}` : scope ? "Pick a day to block" : "Choose a tour first"}
      </button>
      <p role="status" className={`text-sm ${result ? "mt-3 flex gap-2" : ""} ${result?.ok ? "text-palm-600" : "text-coral-600"}`}>
        {result && <>{result.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : <CircleAlert className="mt-0.5 size-4 shrink-0" />} {result.message}</>}
      </p>
    </form>
  );
}
