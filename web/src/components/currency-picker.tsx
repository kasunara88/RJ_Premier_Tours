"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Info } from "lucide-react";
import { currencies, DEFAULT_CURRENCY, type CurrencyCode } from "@/config/currencies";
import { setCurrency, useCurrency } from "@/components/currency";

type Props = {
  /** Sets display too (default "inline-flex"), e.g. "hidden lg:inline-flex". */
  className?: string;
  /** Light text on a dark background (footer). */
  dark?: boolean;
  /** Code only on the button ("JPY"), for the tight desktop header. */
  compact?: boolean;
  /** Open the list above the button (footer) or below it. */
  placement?: "down" | "up";
  /** Which edge the list lines up with. */
  align?: "left" | "right";
  /**
   * "inline": a full-width row ("Show prices in … JPY") whose list opens in
   * place and pushes content down. For the phone menu, where a floating list
   * would be cut off.
   */
  variant?: "popover" | "inline";
};

const byCode = Object.fromEntries(currencies.map((c) => [c.code, c])) as Record<CurrencyCode, (typeof currencies)[number]>;

/** The currency's symbol in a small round badge. */
function CurrencyBadge({ code, active, dark }: { code: CurrencyCode; active?: boolean; dark?: boolean }) {
  const s = byCode[code].symbol;
  return (
    <span aria-hidden
      className={`grid size-6 shrink-0 place-items-center rounded-full font-bold leading-none ${s.length > 1 ? "text-[0.6rem]" : "text-xs"} ${
        active ? "bg-gold-300 text-brand-950" : dark ? "bg-white/15 text-white" : "bg-brand-50 text-brand-700"
      }`}>
      {s}
    </span>
  );
}

/**
 * Currency drop-down: a button and a listbox (ARIA listbox pattern).
 * Keyboard: ↑ ↓ Home End to move, Enter or Space to choose, Esc to close,
 * and a letter jumps to the next currency starting with it.
 */
export function CurrencyPicker({ className = "inline-flex", dark = false, compact = false, placement = "down", align = "right", variant = "popover" }: Props) {
  const chosen = useCurrency();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = byCode[chosen];

  function show(at = currencies.findIndex((c) => c.code === chosen)) {
    setActive(Math.max(0, at));
    setOpen(true);
  }
  function close(refocus = true) {
    setOpen(false);
    if (refocus) button.current?.focus();
  }
  function choose(code: CurrencyCode) {
    setCurrency(code);
    close();
  }

  // Move focus into the list when it opens; close on a click outside.
  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Keep the highlighted option in view.
  useEffect(() => {
    if (open) list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function onButtonKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      show();
    }
  }

  function onListKey(e: React.KeyboardEvent) {
    const last = currencies.length - 1;
    const move: Record<string, number> = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last };
    if (e.key in move) {
      e.preventDefault();
      setActive(move[e.key]);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(currencies[active].code);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      setOpen(false);
    } else if (/^[a-z]$/i.test(e.key)) {
      // Next currency whose code or name starts with the letter.
      const k = e.key.toLowerCase();
      for (let step = 1; step <= currencies.length; step++) {
        const i = (active + step) % currencies.length;
        const c = currencies[i];
        if (c.code.toLowerCase().startsWith(k) || c.label.toLowerCase().startsWith(k)) {
          setActive(i);
          break;
        }
      }
    }
  }

  const options = (
    <ul
      ref={list}
      id={`${id}-list`}
      role="listbox"
      tabIndex={-1}
      aria-labelledby={`${id}-label`}
      aria-activedescendant={`${id}-opt-${active}`}
      onKeyDown={onListKey}
      className={`px-1.5 pb-1.5 focus:outline-none ${variant === "inline" ? "" : "max-h-72 overflow-y-auto overscroll-contain"}`}
    >
      {currencies.map((c, i) => {
        const selected = c.code === chosen;
        return (
          <li
            key={c.code}
            id={`${id}-opt-${i}`}
            data-index={i}
            role="option"
            aria-selected={selected}
            onClick={() => choose(c.code)}
            onMouseMove={() => active !== i && setActive(i)}
            className={`flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition-colors ${
              i === active ? "bg-brand-50" : ""
            }`}
          >
            <CurrencyBadge code={c.code} active={selected} />
            <span className={`flex-1 ${selected ? "font-semibold text-brand-900" : "text-ink/80"}`}>{c.label}</span>
            <span className="font-mono text-xs text-ink/40">{c.code}</span>
            <Check aria-hidden className={`size-4 text-brand-600 ${selected ? "" : "invisible"}`} />
          </li>
        );
      })}
    </ul>
  );

  const note = (
    <p className="flex gap-2 border-t border-ink/5 bg-sand-50 px-4 py-2.5 text-xs leading-snug text-ink/55">
      <Info aria-hidden className="mt-px size-3.5 shrink-0 text-brand-500" />
      {chosen === DEFAULT_CURRENCY ? "Prices are in US dollars, the currency you pay in." : "Estimates at today's rate. You always pay in US dollars."}
    </p>
  );

  if (variant === "inline") {
    return (
      <div ref={root} className={`w-full overflow-hidden rounded-2xl bg-sand-50 ${className === "inline-flex" ? "" : className}`}>
        <button
          ref={button}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-label={`Show prices in: ${current.label}`}
          onClick={() => (open ? close(false) : show())}
          onKeyDown={onButtonKey}
          className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
        >
          <span id={`${id}-label`} className="text-sm text-ink/60">Show prices in</span>
          <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-ink/85">
            <CurrencyBadge code={chosen} />
            {current.code}
            <ChevronDown aria-hidden className={`size-4 opacity-60 transition ${open ? "rotate-180" : ""}`} />
          </span>
        </button>
        {open && (
          <div className="border-t border-ink/5 bg-white motion-safe:animate-[step-in_0.25s_ease-out]">
            <div className="pt-1.5">{options}</div>
            {note}
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={root} className={`relative ${className}`}>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={`Show prices in: ${current.label}`}
        title="Show prices in"
        onClick={() => (open ? close(false) : show())}
        onKeyDown={onButtonKey}
        className={`flex items-center gap-1.5 whitespace-nowrap rounded-full py-1 pr-2 pl-1 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 ${
          dark
            ? `text-white hover:bg-white/10 focus-visible:ring-gold-300 ${open ? "bg-white/10" : "bg-white/5 ring-1 ring-white/15"}`
            : `text-ink/80 hover:bg-brand-50 hover:text-brand-700 focus-visible:ring-brand-500 ${open ? "bg-brand-50 text-brand-700" : ""}`
        }`}
      >
        <CurrencyBadge code={chosen} dark={dark} />
        <span className={compact ? "hidden xl:inline" : ""}>{current.code}</span>
        {!compact && <span className={`hidden font-normal sm:inline ${dark ? "text-white/60" : "text-ink/50"}`}>· {current.label}</span>}
        <ChevronDown aria-hidden className={`size-3.5 opacity-60 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          className={`absolute z-50 w-64 overflow-hidden rounded-2xl bg-white text-ink shadow-2xl shadow-brand-950/15 ring-1 ring-ink/5 motion-safe:animate-[pop_0.18s_ease-out] ${
            placement === "up" ? "bottom-full mb-2" : "top-full mt-2"
          } ${align === "right" ? "right-0" : "left-0"} ${placement === "up" ? (align === "right" ? "origin-bottom-right" : "origin-bottom-left") : align === "right" ? "origin-top-right" : "origin-top-left"}`}
        >
          <p id={`${id}-label`} className="px-4 pt-3 pb-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ink/45">Show prices in</p>
          {options}
          {note}
        </div>
      )}
    </div>
  );
}
