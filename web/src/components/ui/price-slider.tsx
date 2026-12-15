"use client";

import { useId, useState } from "react";
import { useMoney } from "@/components/currency";

/**
 * Branded "max price" slider. It is still a real <input type="range"> underneath
 * (so keyboard, touch and screen readers work natively), restyled in
 * globals.css (.price-range) with a teal filled track and a round handle.
 *
 * The label updates live while dragging. The search runs on release, through
 * the native "change" event the input fires. At the top of the range the value
 * means "any price".
 */
export function PriceSlider({
  name,
  label,
  min,
  max,
  step = 5,
  defaultValue,
  currencySymbol = "$",
}: {
  name: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  /** Omit for "any price". */
  defaultValue?: number;
  currencySymbol?: string;
}) {
  const id = useId();
  const initial = Math.min(max, defaultValue ?? max);
  const [value, setValue] = useState(initial);

  // When the page hands us a new value (e.g. after "Clear"), show it.
  const [prevInitial, setPrevInitial] = useState(initial);
  if (initial !== prevInitial) {
    setPrevInitial(initial);
    setValue(initial);
  }

  const isAny = value >= max;
  const money = useMoney();
  // The filter works in US$ (tour prices); the label shows the guest's currency.
  const text = isAny ? "Any price" : money.converting() ? `Up to ${money.format(value)}` : `Up to ${currencySymbol}${value}`;
  const fill = ((value - min) / (max - min)) * 100;

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-semibold">{label}</label>
        <output htmlFor={id} aria-hidden className={`text-sm font-semibold ${isAny ? "text-ink/50" : "text-brand-700"}`}>
          {text}
        </output>
      </div>
      <input
        id={id}
        name={name}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        aria-valuetext={text}
        style={{ "--fill": `${fill}%` } as React.CSSProperties}
        className="price-range mt-3 w-full"
      />
      <div aria-hidden className="mt-1 flex justify-between text-xs text-ink/40">
        <span>{currencySymbol}{min}</span>
        <span>{currencySymbol}{max}+</span>
      </div>
    </div>
  );
}
