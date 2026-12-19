import Form from "next/form";
import { MapPin, Search } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { GuestStepper } from "@/components/ui/guest-stepper";

/** Where, when, how many: opens /tours with those filters (inside one country if given). */
export function TourSearch({ country, hint, className = "" }: { country?: string; hint: string; className?: string }) {
  return (
    <Form
      action="/tours"
      className={`grid gap-2 rounded-3xl bg-white p-2 text-ink [text-shadow:none] shadow-2xl shadow-brand-950/40 sm:grid-cols-[1.3fr_1fr_0.7fr_auto] sm:rounded-full ${className}`}
    >
      {country && <input type="hidden" name="country" value={country} />}
      <label className="flex items-center gap-3 rounded-2xl px-4 py-2.5 transition hover:bg-sand-50 sm:rounded-full">
        <MapPin className="size-5 shrink-0 text-brand-500" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink/50">Where to?</span>
          <input name="q" placeholder={hint} className="w-full bg-transparent outline-none placeholder:text-ink/40" />
        </span>
      </label>
      <DatePicker name="date" label="When" variant="inline" />
      <GuestStepper name="guests" label="Guests" defaultValue={2} variant="inline" />
      <button
        type="submit"
        className="flex items-center justify-center gap-2 rounded-2xl bg-coral-500 px-7 py-4 font-semibold text-white transition hover:bg-coral-600 sm:rounded-full"
      >
        <Search className="size-5" /> Search
      </button>
    </Form>
  );
}
