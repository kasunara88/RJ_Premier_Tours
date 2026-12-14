"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Minus, Plus, Users, type LucideIcon } from "lucide-react";

/**
 * Branded − / + counter that replaces the browser's number box.
 * The number is a WAI-ARIA spinbutton: ArrowUp/ArrowDown, PageUp/PageDown
 * (±5), Home/End, and typing a digit all work.
 *
 * With `allowAny`, going below `min` shows "Any" and submits an empty value.
 * Submits through a hidden input and fires a bubbling native "change" event
 * (debounced, so tapping + three times runs one search, not three).
 */
export function GuestStepper({
  name,
  label,
  defaultValue,
  min = 1,
  max = 50,
  allowAny = false,
  variant = "field",
  unit = ["guest", "guests"],
  sideText = "Travellers",
  icon: Icon = Users,
  onValueChange,
}: {
  name: string;
  label: string;
  defaultValue?: number;
  min?: number;
  max?: number;
  allowAny?: boolean;
  /** "field": bordered box. "inline": borderless, for the hero search bar. */
  variant?: "field" | "inline";
  /** Words for one / many, used by screen readers and the − / + buttons. */
  unit?: [string, string];
  /** Text shown inside the "field" box, left of the counter. */
  sideText?: string;
  /** Icon shown next to the label. */
  icon?: LucideIcon;
  /** Called with the new number (null = "Any") after the user changes it. */
  onValueChange?: (value: number | null) => void;
}) {
  const id = useId();
  const labelId = `${id}-label`;
  const initial = defaultValue ?? (allowAny ? null : min);

  const [value, setValue] = useState<number | null>(initial);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const userChanged = useRef(false);
  const typed = useRef({ text: "", at: 0 });

  // When the page hands us a new value (e.g. after "Clear"), show it.
  const [prevInitial, setPrevInitial] = useState(initial);
  if (initial !== prevInitial) {
    setPrevInitial(initial);
    setValue(initial);
  }

  // Tell the form about the user's change, once they pause.
  useEffect(() => {
    if (!userChanged.current) return;
    userChanged.current = false;
    onValueChange?.(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      inputRef.current?.dispatchEvent(new Event("change", { bubbles: true }));
    }, 450);
  }, [value, onValueChange]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const floor = allowAny ? null : min;
  function set(next: number | null) {
    const v = next === null || next < min ? floor : Math.min(max, next);
    if (v === value) return;
    userChanged.current = true;
    setValue(v);
  }
  const step = (n: number) => set(value === null ? (n > 0 ? min : null) : value + n);

  function onKeyDown(e: React.KeyboardEvent) {
    const keys: Record<string, () => void> = {
      ArrowUp: () => step(1),
      ArrowRight: () => step(1),
      ArrowDown: () => step(-1),
      ArrowLeft: () => step(-1),
      PageUp: () => step(5),
      PageDown: () => step(-5),
      Home: () => set(floor),
      End: () => set(max),
    };
    if (keys[e.key]) {
      e.preventDefault();
      keys[e.key]();
    } else if (/^\d$/.test(e.key)) {
      // Type a number: "1" then "2" quickly gives 12.
      e.preventDefault();
      const t = typed.current;
      const now = Date.now();
      t.text = now - t.at > 800 ? e.key : t.text + e.key;
      t.at = now;
      const n = Number(t.text);
      if (n >= min) set(n);
    } else if ((e.key === "Backspace" || e.key === "Delete") && allowAny) {
      e.preventDefault();
      set(null);
    }
  }

  const text = value === null ? "Any" : String(value);
  const valueText = value === null ? `Any number of ${unit[1]}` : `${value} ${value === 1 ? unit[0] : unit[1]}`;
  const canDown = value !== null && (allowAny || value > min);
  const canUp = value === null || value < max;

  const roundBtn =
    "flex size-8 shrink-0 items-center justify-center rounded-full ring-1 ring-brand-100 bg-white text-brand-700 transition hover:bg-brand-50 hover:ring-brand-500/50 disabled:cursor-not-allowed disabled:text-ink/20 disabled:ring-ink/5 disabled:hover:bg-white";

  const counter = (
    <div className="flex items-center gap-2">
      <button type="button" tabIndex={-1} aria-label={`Fewer ${unit[1]}`} disabled={!canDown} onClick={() => step(-1)} className={roundBtn}>
        <Minus className="size-4" />
      </button>
      <span
        role="spinbutton"
        tabIndex={0}
        aria-labelledby={labelId}
        aria-valuemin={allowAny ? min - 1 : min}
        aria-valuemax={max}
        aria-valuenow={value ?? min - 1}
        aria-valuetext={valueText}
        onKeyDown={onKeyDown}
        className={`min-w-8 rounded-md px-1 text-center font-semibold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
          value === null ? "text-ink/50" : "text-ink"
        }`}
      >
        {text}
      </span>
      <button type="button" tabIndex={-1} aria-label={`More ${unit[1]}`} disabled={!canUp} onClick={() => step(1)} className={roundBtn}>
        <Plus className="size-4" />
      </button>
    </div>
  );

  return (
    <div>
      <input ref={inputRef} type="hidden" name={name} value={value ?? ""} />
      {variant === "inline" ? (
        <div className="flex items-center gap-3 rounded-2xl px-4 py-2.5 sm:rounded-full">
          <Icon className="size-5 shrink-0 text-brand-500" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span id={labelId} className="text-[11px] font-semibold uppercase tracking-wider text-ink/50">{label}</span>
            <span className="mt-0.5">{counter}</span>
          </span>
        </div>
      ) : (
        <>
          <span id={labelId} className="mb-2 block text-sm font-semibold">{label}</span>
          <div className="flex items-center justify-between gap-3 rounded-xl bg-white px-3.5 py-1.5 ring-1 ring-brand-100">
            <span className="flex items-center gap-2 text-sm text-ink/60">
              <Icon className="size-4 text-brand-500" />
              {sideText}
            </span>
            {counter}
          </div>
        </>
      )}
    </div>
  );
}
