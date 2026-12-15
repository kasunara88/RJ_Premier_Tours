"use client";

import Form from "next/form";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { TourFilters } from "@/lib/tours";
import { Select as CustomSelect } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { GuestStepper } from "@/components/ui/guest-stepper";
import { PriceSlider } from "@/components/ui/price-slider";

type Options = {
  maxPrice: number;
  durations: Record<string, string>;
};

/**
 * The slim search bar above the tours: search, date, guests and a
 * "More filters" panel (tour length and price). A plain GET form, so it works
 * without JavaScript; with JS the search runs as soon as a bar field changes,
 * while the panel waits for its "Show tours" button.
 */
export function TourFilterBar({ filters, options }: { filters: TourFilters; options: Options }) {
  const formRef = useRef<HTMLFormElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const priceCeil = Math.max(50, Math.ceil(options.maxPrice / 10) * 10);
  const moreCount = (filters.duration ? 1 : 0) + (filters.maxPrice ? 1 : 0);

  // Native "change" fires once per edit (leaving the text box, picking a date,
  // a pause after tapping + / −). Changes inside the panel wait for its button.
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const onChange = (e: Event) => {
      if (dialogRef.current?.contains(e.target as Node)) return;
      form.requestSubmit();
    };
    form.addEventListener("change", onChange);
    return () => form.removeEventListener("change", onChange);
  }, []);

  // After navigation (e.g. removing a filter chip), show the new search in
  // every field: reset() restores the defaults React just rendered.
  const key = JSON.stringify(filters);
  useEffect(() => {
    formRef.current?.reset();
  }, [key]);

  // Stop the page behind from scrolling while the panel is open.
  useEffect(() => {
    if (!panelOpen) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [panelOpen]);

  /** Leave out empty fields (and "any price") so the address stays short: /tours?q=ella. */
  function tidyBeforeSubmit(form: HTMLFormElement) {
    const skipped: HTMLInputElement[] = [];
    for (const el of Array.from(form.elements)) {
      if (!(el instanceof HTMLInputElement) || !el.name || el.disabled) continue;
      if ((el.type === "radio" || el.type === "checkbox") && !el.checked) continue;
      const anyPrice = el.name === "maxPrice" && Number(el.value) >= priceCeil;
      if (el.value === "" || anyPrice) {
        el.disabled = true;
        skipped.push(el);
      }
    }
    // The address is built straight after this handler; then switch them back on.
    setTimeout(() => skipped.forEach((el) => (el.disabled = false)));
  }

  function openPanel() {
    dialogRef.current?.showModal();
    setPanelOpen(true);
  }
  function closePanel() {
    dialogRef.current?.close();
  }

  return (
    <Form ref={formRef} action="/tours" onSubmit={(e) => { tidyBeforeSubmit(e.currentTarget); closePanel(); }}>
      {/* Kept as they are while searching from the bar */}
      {filters.country && <input type="hidden" name="country" value={filters.country} />}
      {filters.destination && <input type="hidden" name="destination" value={filters.destination} />}
      {filters.category && <input type="hidden" name="category" value={filters.category} />}
      {filters.sort !== "recommended" && <input type="hidden" name="sort" value={filters.sort} />}

      <div className="grid grid-cols-2 gap-1 rounded-3xl bg-white p-1.5 shadow-lg shadow-brand-950/5 ring-1 ring-ink/5 lg:flex lg:items-center lg:rounded-full lg:p-2">
        <label className="col-span-2 flex items-center gap-3 rounded-2xl px-4 py-2.5 transition hover:bg-sand-50 lg:min-w-0 lg:flex-[1.4] lg:rounded-full">
          <Search className="size-5 shrink-0 text-brand-500" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink/50">Search</span>
            <input name="q" defaultValue={filters.q} placeholder="Tour, place or activity"
              className="w-full bg-transparent outline-none placeholder:text-ink/40" />
          </span>
        </label>
        <Divider />
        <div className="min-w-0 lg:flex-1">
          <DatePicker name="date" label="When" variant="inline" defaultValue={filters.date ?? ""} />
        </div>
        <Divider />
        <div className="min-w-0 lg:flex-1">
          <GuestStepper name="guests" label="Guests" variant="inline" defaultValue={filters.guests} allowAny />
        </div>
        <button type="button" onClick={openPanel} aria-haspopup="dialog" aria-expanded={panelOpen}
          className="col-span-2 flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-brand-50 px-5 py-3 font-semibold text-brand-900 transition hover:bg-brand-100 lg:self-stretch lg:rounded-full lg:px-7 lg:py-0">
          <SlidersHorizontal className="size-4" /> Filters
          {moreCount > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-brand-700 text-xs text-white">{moreCount}</span>
          )}
        </button>
        <noscript>
          <button type="submit" className="rounded-full bg-coral-500 px-5 py-3 font-semibold text-white">Search</button>
        </noscript>
      </div>

      {/* More filters: a side panel on desktop, a bottom sheet on phones */}
      <dialog
        ref={dialogRef}
        aria-labelledby="more-filters-title"
        onClose={() => setPanelOpen(false)}
        onClick={(e) => e.target === e.currentTarget && closePanel()}
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none rounded-t-3xl bg-white p-0 text-ink shadow-2xl backdrop:bg-brand-950/50 backdrop:backdrop-blur-sm open:animate-[sheet-up_280ms_cubic-bezier(0.22,1,0.36,1)] sm:mt-0 sm:ml-auto sm:h-dvh sm:max-h-none sm:w-[400px] sm:rounded-none sm:open:animate-[sheet-in_260ms_cubic-bezier(0.22,1,0.36,1)]"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-ink/5 px-6 py-4">
            <h2 id="more-filters-title" className="text-lg font-bold text-brand-900">More filters</h2>
            <button type="button" onClick={closePanel} aria-label="Close filters"
              className="flex size-10 items-center justify-center rounded-full transition hover:bg-sand-50">
              <X className="size-5" />
            </button>
          </div>

          <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
            <fieldset>
              <legend className="text-sm font-semibold">Tour length</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {[["", "Any length"], ...Object.entries(options.durations)].map(([value, label]) => (
                  <label key={value || "any"}
                    className="cursor-pointer rounded-full px-4 py-2 text-sm font-medium ring-1 ring-brand-100 transition hover:ring-brand-500/50 has-checked:bg-brand-700 has-checked:text-white has-checked:ring-brand-700 has-focus-visible:ring-2 has-focus-visible:ring-brand-500">
                    <input type="radio" name="duration" value={value} defaultChecked={(filters.duration ?? "") === value} className="sr-only" />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <PriceSlider name="maxPrice" label="Max price per person" min={10} max={priceCeil} step={5} defaultValue={filters.maxPrice} />
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-ink/5 px-6 py-4">
            <Link href="/tours" onClick={closePanel} className="rounded-full px-4 py-2.5 text-sm font-semibold text-ink/60 transition hover:bg-sand-50 hover:text-ink">
              Clear all
            </Link>
            <button type="submit" className="rounded-full bg-coral-500 px-6 py-3 font-semibold text-white transition hover:bg-coral-600">
              Show tours
            </button>
          </div>
        </div>
      </dialog>
    </Form>
  );
}

function Divider() {
  return <span aria-hidden className="hidden h-8 w-px shrink-0 bg-ink/10 lg:block" />;
}

/** Sort dropdown shown above the results; keeps all current filters. */
export function SortSelect({ filters, sorts }: { filters: TourFilters; sorts: Record<string, string> }) {
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <Form ref={formRef} action="/tours" className="flex items-center gap-2 text-sm">
      {Object.entries(filters).map(([k, v]) =>
        k !== "sort" && v !== undefined ? <input key={k} type="hidden" name={k} value={String(v)} /> : null,
      )}
      <span className="hidden text-ink/60 sm:inline" aria-hidden>Sort by</span>
      <CustomSelect
        name="sort"
        label="Sort by"
        hideLabel
        align="right"
        defaultValue={filters.sort}
        options={Object.entries(sorts).map(([v, l]) => ({ value: v, label: l }))}
        onValueChange={() => formRef.current?.requestSubmit()}
        buttonClassName="py-2! text-sm"
      />
      <noscript><button type="submit" className="underline">Go</button></noscript>
    </Form>
  );
}
