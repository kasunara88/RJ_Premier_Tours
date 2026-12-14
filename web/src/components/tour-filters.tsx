"use client";

import Form from "next/form";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import type { TourFilters } from "@/lib/tours";
import { Select as CustomSelect } from "@/components/ui/select";

type Options = {
  destinations: { slug: string; name: string }[];
  categories: { slug: string; name: string }[];
  maxPrice: number;
  durations: Record<string, string>;
  sorts: Record<string, string>;
};

/**
 * Plain GET form: works without JavaScript (Apply button) and, with JS,
 * re-runs the search as soon as any filter changes.
 */
export function TourFiltersForm({ filters, options }: { filters: TourFilters; options: Options }) {
  const formRef = useRef<HTMLFormElement>(null);
  const priceCeil = Math.max(50, Math.ceil(options.maxPrice / 10) * 10);

  // Native "change" fires once per edit (on slider release / leaving a text box),
  // unlike React's onChange which fires on every keystroke.
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const submit = () => form.requestSubmit();
    form.addEventListener("change", submit);
    return () => form.removeEventListener("change", submit);
  }, []);

  // After navigation (e.g. "Clear"), show the new search in the text, date,
  // number and range fields: reset() restores the defaults React just rendered.
  const key = JSON.stringify(filters);
  useEffect(() => {
    formRef.current?.reset();
  }, [key]);

  return (
    <Form ref={formRef} action="/tours" className="space-y-6">
      <div>
        <label htmlFor="q" className="text-sm font-semibold">Search</label>
        <div className="mt-2 flex items-center gap-2 rounded-lg bg-white px-3 py-2 ring-1 ring-brand-100 focus-within:ring-2 focus-within:ring-brand-500">
          <Search className="size-4 text-ink/40" />
          <input id="q" name="q" defaultValue={filters.q} placeholder="Tour or place" className="w-full bg-transparent outline-none" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="date" className="text-sm font-semibold">Date</label>
          <input
            id="date"
            name="date"
            type="date"
            defaultValue={filters.date}
            className="mt-2 w-full rounded-lg bg-white px-3 py-2 ring-1 ring-brand-100 outline-none"
          />
        </div>
        <div>
          <label htmlFor="guests" className="text-sm font-semibold">Guests</label>
          <input
            id="guests"
            name="guests"
            type="number"
            min={1}
            max={50}
            defaultValue={filters.guests}
            placeholder="Any"
            className="mt-2 w-full rounded-lg bg-white px-3 py-2 ring-1 ring-brand-100 outline-none"
          />
        </div>
      </div>

      <Select name="destination" label="Destination" value={filters.destination} anyLabel="All destinations"
        options={options.destinations.map((d) => [d.slug, d.name])} />
      <Select name="category" label="Experience" value={filters.category} anyLabel="All experiences"
        options={options.categories.map((c) => [c.slug, c.name])} />
      <Select name="duration" label="Duration" value={filters.duration} anyLabel="Any length"
        options={Object.entries(options.durations)} />

      <div>
        <label htmlFor="maxPrice" className="flex justify-between text-sm font-semibold">
          Max price <output htmlFor="maxPrice" className="font-normal text-ink/60">
            {filters.maxPrice ? `$${filters.maxPrice}` : "Any"}
          </output>
        </label>
        <input
          id="maxPrice"
          name="maxPrice"
          type="range"
          min={10}
          max={priceCeil}
          step={5}
          defaultValue={filters.maxPrice ?? priceCeil}
          className="mt-3 w-full accent-coral-500"
        />
      </div>

      <input type="hidden" name="sort" value={filters.sort} />

      <div className="flex gap-3">
        <button type="submit" className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 py-2.5 font-medium text-white hover:bg-brand-900">
          <SlidersHorizontal className="size-4" /> Apply
        </button>
        <Link href="/tours" className="rounded-lg px-4 py-2.5 text-sm font-medium text-ink/60 ring-1 ring-brand-100 hover:bg-white">
          Clear
        </Link>
      </div>
    </Form>
  );
}

function Select({ name, label, value, anyLabel, options }: {
  name: string;
  label: string;
  value?: string;
  anyLabel: string;
  options: [string, string][];
}) {
  return (
    <CustomSelect
      name={name}
      label={label}
      defaultValue={value ?? ""}
      options={[{ value: "", label: anyLabel }, ...options.map(([v, l]) => ({ value: v, label: l }))]}
    />
  );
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
