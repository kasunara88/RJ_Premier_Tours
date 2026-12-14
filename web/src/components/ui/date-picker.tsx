"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

/* ── Date helpers: plain "YYYY-MM-DD" strings, calendar maths in UTC ── */

const pad = (n: number) => String(n).padStart(2, "0");
const toKey = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const fromKey = (k: string) => new Date(`${k}T00:00:00Z`);
const addDays = (k: string, n: number) => {
  const d = fromKey(k);
  d.setUTCDate(d.getUTCDate() + n);
  return toKey(d);
};
const addMonths = (k: string, n: number) => {
  const d = fromKey(k);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return toKey(d);
};
const clamp = (k: string, min: string, max: string) => (k < min ? min : k > max ? max : k);
const fmt = (k: string, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(fromKey(k));
/** Today's date in Sri Lanka, where every tour happens. */
const todayInColombo = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date());

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const POPOVER_W = 320;

/**
 * Branded date picker that replaces the browser's native one.
 * Keyboard (WAI-ARIA date picker dialog pattern): arrows move by day/week,
 * Home/End to week start/end, PageUp/PageDown by month (Shift: by year),
 * Enter/Space to pick, Esc to close. Past days are disabled.
 *
 * Submits through a hidden input ("YYYY-MM-DD", or empty for any date) and
 * fires a bubbling native "change" event so auto-search forms keep working.
 * The calendar opens in a portal so it is never clipped by its container.
 */
export function DatePicker({
  name,
  label,
  defaultValue = "",
  placeholder = "Any date",
  variant = "field",
  hideLabel = false,
  maxDaysAhead = 365,
  minDate,
  clearLabel = "Any date",
  invalid = false,
  onValueChange,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
  /** "field": bordered box. "inline": borderless, for the hero search bar. */
  variant?: "field" | "inline";
  hideLabel?: boolean;
  maxDaysAhead?: number;
  /** Earliest day that can be picked ("YYYY-MM-DD"); today is always the minimum. */
  minDate?: string;
  /** Text of the button that clears the date. */
  clearLabel?: string;
  /** Show the field in its error state. */
  invalid?: boolean;
  /** Called with the new value after the user picks a day (or clears it). */
  onValueChange?: (value: string) => void;
}) {
  const id = useId();
  const labelId = `${id}-label`;
  const dialogId = `${id}-dialog`;
  const titleId = `${id}-title`;

  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState("");
  const [focusKey, setFocusKey] = useState("");
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const userPicked = useRef(false);
  const moveFocus = useRef(false);

  // When the page hands us a new value (e.g. after "Clear"), show it.
  const [prevDefault, setPrevDefault] = useState(defaultValue);
  if (defaultValue !== prevDefault) {
    setPrevDefault(defaultValue);
    setValue(defaultValue);
  }

  const maxKey = today ? addDays(today, maxDaysAhead) : "";
  // First day that can be picked: today, or a later minDate (e.g. the arrival date).
  const floor = minDate && minDate > today ? minDate : today;

  // After the user's pick is rendered into the hidden input, tell the form.
  useEffect(() => {
    if (!userPicked.current) return;
    userPicked.current = false;
    inputRef.current?.dispatchEvent(new Event("change", { bubbles: true }));
    onValueChange?.(value);
  }, [value, onValueChange]);

  // Place the calendar under the trigger (or above it if there is no room).
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const r = triggerRef.current?.getBoundingClientRect();
      const h = popRef.current?.offsetHeight ?? 380;
      if (!r) return;
      const below = r.bottom + 8;
      const top = below + h > window.innerHeight - 8 && r.top - h - 8 > 8 ? r.top - h - 8 : below;
      const left = Math.max(8, Math.min(r.left, window.innerWidth - POPOVER_W - 8));
      setPos({ top, left });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  // Close when clicking or tapping anywhere else.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!popRef.current?.contains(t) && !triggerRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Keyboard focus follows the highlighted day.
  useEffect(() => {
    if (!open || !moveFocus.current || !pos) return;
    popRef.current?.querySelector<HTMLButtonElement>(`[data-day="${focusKey}"]`)?.focus();
  }, [open, focusKey, pos]);

  function openCalendar() {
    const t = todayInColombo(); // read the clock only on interaction, never while rendering
    setToday(t);
    const min = minDate && minDate > t ? minDate : t;
    setFocusKey(clamp(value || min, min, addDays(t, maxDaysAhead)));
    moveFocus.current = true;
    setPos(null);
    setOpen(true);
  }

  function close(refocus = true) {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  }

  function pick(k: string) {
    if (k !== value) {
      userPicked.current = true;
      setValue(k);
    }
    close();
  }

  function onGridKey(e: React.KeyboardEvent) {
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(focusKey, -1),
      ArrowRight: () => addDays(focusKey, 1),
      ArrowUp: () => addDays(focusKey, -7),
      ArrowDown: () => addDays(focusKey, 7),
      Home: () => addDays(focusKey, -((fromKey(focusKey).getUTCDay() + 6) % 7)),
      End: () => addDays(focusKey, 6 - ((fromKey(focusKey).getUTCDay() + 6) % 7)),
      PageUp: () => addMonths(focusKey, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focusKey, e.shiftKey ? 12 : 1),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    moveFocus.current = true;
    setFocusKey(clamp(move(), floor, maxKey));
  }

  function shiftMonth(n: number) {
    moveFocus.current = false; // keep focus on the arrow button
    setFocusKey(clamp(addMonths(focusKey, n), floor, maxKey));
  }

  /* ── Calendar for the month that contains focusKey ── */
  const month = focusKey.slice(0, 7);
  const first = `${month}-01`;
  // Only built while open: focusKey is empty until the calendar opens.
  const lead = focusKey ? (fromKey(first).getUTCDay() + 6) % 7 : 0; // Monday-first
  const daysInMonth = focusKey ? new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).getUTCDate() : 0;
  const cells: (string | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${pad(i + 1)}`),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  const display = value ? fmt(value, { weekday: "short", day: "numeric", month: "short" }) : placeholder;
  const triggerAria = value ? `${label}: ${fmt(value, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}` : `${label}: ${placeholder}`;

  const trigger =
    variant === "inline" ? (
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-label={triggerAria}
        onClick={() => (open ? close(false) : openCalendar())}
        className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-left transition outline-none hover:bg-sand-50 focus-visible:ring-2 focus-visible:ring-brand-500 sm:rounded-full"
      >
        <CalendarDays className="size-5 shrink-0 text-brand-500" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span id={labelId} className="text-[11px] font-semibold uppercase tracking-wider text-ink/50">{label}</span>
          <span className={`truncate ${value ? "text-ink" : "text-ink/40"}`}>{display}</span>
        </span>
      </button>
    ) : (
      <>
        <span id={labelId} className={hideLabel ? "sr-only" : "mb-2 block text-sm font-semibold"}>{label}</span>
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? dialogId : undefined}
          aria-label={triggerAria}
          onClick={() => (open ? close(false) : openCalendar())}
          className={`flex w-full items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 text-left ring-1 transition outline-none hover:ring-brand-500/50 focus-visible:ring-2 focus-visible:ring-brand-500 ${
            open ? "ring-2 ring-brand-500" : invalid ? "ring-2 ring-coral-500" : "ring-brand-100"
          }`}
        >
          <span className={`flex min-w-0 items-center gap-2 ${value ? "text-ink" : "text-ink/60"}`}>
            <CalendarDays className="size-4 shrink-0 text-brand-500" />
            <span className="truncate">{display}</span>
          </span>
          <ChevronDown className={`size-4 shrink-0 text-ink/50 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </>
    );

  return (
    <div className="relative">
      <input ref={inputRef} type="hidden" name={name} value={value} />
      {trigger}

      {open &&
        createPortal(
          <div
            ref={popRef}
            id={dialogId}
            role="dialog"
            aria-modal="false"
            aria-labelledby={titleId}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                close();
              }
            }}
            onBlur={(e) => {
              const next = e.relatedTarget as Node | null;
              if (next && !popRef.current?.contains(next) && next !== triggerRef.current) close(false);
            }}
            style={{ top: pos?.top ?? -9999, left: pos?.left ?? 0, width: POPOVER_W }}
            className="fixed z-[60] animate-[select-in_140ms_ease-out] rounded-3xl bg-white p-4 text-ink shadow-2xl shadow-brand-950/20 ring-1 ring-ink/5"
          >
            <div className="flex items-center justify-between">
              <button
                type="button"
                aria-label="Previous month"
                disabled={month <= floor.slice(0, 7)}
                onClick={() => shiftMonth(-1)}
                className="flex size-9 items-center justify-center rounded-full transition hover:bg-brand-50 disabled:opacity-25 disabled:hover:bg-transparent"
              >
                <ChevronLeft className="size-5" />
              </button>
              <p id={titleId} className="font-semibold text-brand-900" aria-live="polite">
                {fmt(first, { month: "long", year: "numeric" })}
              </p>
              <button
                type="button"
                aria-label="Next month"
                disabled={month >= maxKey.slice(0, 7)}
                onClick={() => shiftMonth(1)}
                className="flex size-9 items-center justify-center rounded-full transition hover:bg-brand-50 disabled:opacity-25 disabled:hover:bg-transparent"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>

            <table role="grid" aria-labelledby={titleId} onKeyDown={onGridKey} className="mt-3 w-full border-collapse text-center text-sm">
              <thead>
                <tr>
                  {WEEKDAYS.map((d) => (
                    <th key={d} scope="col" className="pb-2 text-xs font-medium text-ink/40">{d}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeks.map((week, w) => (
                  <tr key={w}>
                    {week.map((k, i) => {
                      if (!k) return <td key={`e-${w}-${i}`} />;
                      const disabled = k < floor || k > maxKey;
                      const selected = k === value;
                      const isToday = k === today;
                      return (
                        <td key={k} className="p-0.5">
                          <button
                            type="button"
                            data-day={k}
                            tabIndex={k === focusKey ? 0 : -1}
                            disabled={disabled}
                            aria-pressed={selected}
                            aria-current={isToday ? "date" : undefined}
                            aria-label={fmt(k, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                            onClick={() => pick(k)}
                            className={`relative mx-auto flex size-9 items-center justify-center rounded-full transition outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 ${
                              selected
                                ? "bg-brand-700 font-semibold text-white"
                                : disabled
                                  ? "cursor-default text-ink/20"
                                  : "text-ink hover:bg-brand-50"
                            } ${isToday && !selected ? "font-semibold text-coral-500" : ""}`}
                          >
                            {+k.slice(8)}
                            {isToday && !selected && <span aria-hidden className="absolute bottom-1 size-1 rounded-full bg-coral-500" />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-3 flex items-center justify-between border-t border-ink/5 pt-3 text-sm">
              <button type="button" onClick={() => pick("")} className="rounded-full px-3 py-1.5 font-medium text-ink/60 transition hover:bg-sand-50 hover:text-ink">
                {clearLabel}
              </button>
              <button type="button" onClick={() => pick(floor)} className="rounded-full px-3 py-1.5 font-semibold text-brand-700 transition hover:bg-brand-50">
                {floor === today ? "Today" : "Earliest"}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
