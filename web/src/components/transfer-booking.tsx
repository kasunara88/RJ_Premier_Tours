"use client";

import { startTransition, useActionState, useId, useState } from "react";
import { ArrowRight, Car, Clock, Loader2, MapPin, Minus, Plane, PlaneLanding, PlaneTakeoff, Plus, Users } from "lucide-react";
import { requestTransfer, type TransferState } from "@/app/(site)/transfers/actions";
import { CopyButton } from "@/components/copy-button";
import { WhatsAppButton } from "@/components/whatsapp";
import { formatDuration, transferPrice, transferRules, vehicleFor, type Airport } from "@/config/transfers";
import { ChargedIn, useMoney } from "@/components/currency";
import { getCountry } from "@/config/countries";

/** Route list + request form for one airport. Choosing a route in the list fills in the form. */
export function TransferBooking({ airport, today }: { airport: Airport; today: string }) {
  const [state, action, pending] = useActionState<TransferState, FormData>(requestTransfer, { status: "idle" });
  const [direction, setDirection] = useState<"from-airport" | "to-airport">("from-airport");
  const [routeId, setRouteId] = useState("");
  const [passengers, setPassengers] = useState(2);
  const id = useId();
  const money = useMoney();

  const route = airport.routes.find((r) => r.id === routeId) ?? null;
  const vehicle = vehicleFor(passengers);
  const errors = state.status === "error" ? state.errors : {};
  const arriving = direction === "from-airport";

  function choose(id: string) {
    setRouteId(id);
    document.getElementById("book-transfer")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (state.status === "sent") {
    return (
      <section id="book-transfer" className="scroll-mt-24 rounded-card bg-white p-6 text-center shadow-lg ring-1 ring-brand-100/60 motion-safe:animate-[step-in_0.4s_ease-out_both] sm:p-10">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-palm-600/10 text-palm-600"><Car className="size-8" /></span>
        <h2 className="mt-4 text-3xl font-bold text-brand-900">Transfer requested!</h2>
        <p className="mx-auto mt-2 max-w-md text-ink/65">{state.summary}</p>
        <div className="mx-auto mt-5 flex max-w-xs items-center justify-between rounded-2xl bg-sand-50 px-4 py-3 text-left">
          <div>
            <p className="text-xs text-ink/50">Reference</p>
            <p className="font-mono text-lg font-bold tracking-wider">{state.reference}</p>
          </div>
          <CopyButton value={state.reference} label="Copy reference" />
        </div>
        <WhatsAppButton country={airport.country} message={state.whatsappMessage} label="Confirm on WhatsApp"
          className="mx-auto mt-6 w-full max-w-sm rounded-full! py-4! text-lg shadow-lg shadow-[#25D366]/25" />
        <p className="mt-3 text-sm text-ink/55">Send it, and we reply with your driver&apos;s name and car. Pay the driver at the end, in cash or by card.</p>
      </section>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
      {/* Routes and prices */}
      <section aria-labelledby={`${id}-routes`}>
        <h2 id={`${id}-routes`} className="text-2xl font-bold text-brand-900">Fixed prices, per vehicle</h2>
        <p className="mt-1 text-sm text-ink/60">
          Car for up to {transferRules.sedanMaxPassengers} passengers. Van for {transferRules.sedanMaxPassengers + 1}–{transferRules.maxPassengers}: +{transferRules.vanSurchargePercent}%.
          Fuel, tolls and parking included. Same price to or from the airport.
        </p>
        <ul className="mt-5 divide-y divide-brand-50 overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-ink/5">
          {airport.routes.map((r) => {
            const on = r.id === routeId;
            return (
              <li key={r.id}>
                <button type="button" onClick={() => choose(r.id)} aria-pressed={on}
                  className={`group flex w-full items-center gap-4 px-4 py-3.5 text-left transition sm:px-5 ${on ? "bg-brand-50" : "hover:bg-sand-50"}`}>
                  <MapPin className={`size-5 shrink-0 ${on ? "text-brand-700" : "text-ink/35"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{r.to}</span>
                    <span className="flex items-center gap-1 text-xs text-ink/55"><Clock className="size-3.5" /> {formatDuration(r.minutes)} · {r.km} km</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-lg font-bold text-brand-900">{money.format(r.price)}</span>
                    <span className="text-xs font-medium text-coral-600 opacity-80 transition group-hover:opacity-100">Choose <ArrowRight className="inline size-3" /></span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-sm text-ink/55">Somewhere else? Ask us on WhatsApp for a price.</p>
      </section>

      {/* Request form */}
      <section id="book-transfer" className="scroll-mt-24 rounded-card bg-white p-5 shadow-lg shadow-brand-900/5 ring-1 ring-brand-100/60 sm:p-6 lg:sticky lg:top-24">
        <h2 className="text-2xl font-bold text-brand-900">Book your transfer</h2>
        <p className="mt-1 text-sm text-ink/60">Pay nothing now. We confirm on WhatsApp, usually within 15 minutes.</p>

        {/* onSubmit instead of action={…}: React would clear the fields after each try, losing what was typed. */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            startTransition(() => action(data));
          }}
          className="mt-5 space-y-4"
          noValidate
        >
          <input type="hidden" name="airport" value={airport.slug} />
          <input type="hidden" name="direction" value={direction} />
          {/* Honeypot for spam bots; display:none so browser autofill never fills it. */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

          {state.status === "error" && state.message && (
            <p role="alert" className="rounded-2xl bg-coral-500/10 p-3 text-sm text-coral-600">{state.message}</p>
          )}

          <div role="radiogroup" aria-label="Direction" className="grid grid-cols-2 gap-1 rounded-full bg-sand-50 p-1 ring-1 ring-brand-100">
            {([
              ["from-airport", "Arriving", PlaneLanding],
              ["to-airport", "Leaving", PlaneTakeoff],
            ] as const).map(([value, label, Icon]) => (
              <button key={value} type="button" role="radio" aria-checked={direction === value} onClick={() => setDirection(value)}
                className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold transition ${
                  direction === value ? "bg-brand-700 text-white shadow" : "text-ink/65 hover:text-brand-700"
                }`}>
                <Icon className="size-4" /> {label}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor={`${id}-route`} className="text-sm font-semibold">{arriving ? `From ${airport.shortName} to` : `To ${airport.shortName} from`}</label>
            <select id={`${id}-route`} name="route" value={routeId} onChange={(e) => setRouteId(e.target.value)} required
              aria-invalid={!!errors.route}
              className={`mt-1.5 w-full rounded-2xl bg-white px-4 py-3 outline-none ring-1 focus:ring-2 ${errors.route ? "ring-coral-500" : "ring-brand-100 focus:ring-brand-500"}`}>
              <option value="">Choose a place…</option>
              {airport.routes.map((r) => <option key={r.id} value={r.id}>{r.to} ({money.format(r.price)})</option>)}
            </select>
            {errors.route && <p className="mt-1 text-xs text-coral-600">{errors.route}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input id={`${id}-date`} name="date" label={arriving ? "Landing date" : "Pickup date"} type="date" min={today} error={errors.date} />
            <Input id={`${id}-time`} name="time" label={arriving ? "Landing time" : "Pickup time"} type="time" hint={getCountry(airport.country).timeLabel} error={errors.time} />
          </div>

          <Input id={`${id}-flight`} name="flight" label="Flight number" optional placeholder="e.g. FZ 567" hint={arriving ? "We track it, so a delay is no problem." : undefined} icon={Plane} />

          <div className="flex items-center justify-between rounded-2xl p-3 ring-1 ring-brand-100">
            <span>
              <span className="flex items-center gap-1.5 text-sm font-semibold"><Users className="size-4" /> Passengers</span>
              <span className="text-xs text-ink/55">{vehicle === "van" ? "Van" : "Car"}</span>
            </span>
            <input type="hidden" name="passengers" value={passengers} />
            <span className="flex items-center gap-3">
              <StepButton label="Fewer passengers" disabled={passengers <= 1} onClick={() => setPassengers((n) => n - 1)}><Minus className="size-4" /></StepButton>
              <span className="w-5 text-center text-lg font-bold tabular-nums" aria-live="polite">{passengers}</span>
              <StepButton label="More passengers" disabled={passengers >= transferRules.maxPassengers} onClick={() => setPassengers((n) => n + 1)}><Plus className="size-4" /></StepButton>
            </span>
          </div>

          <Input id={`${id}-address`} name="address" label={arriving ? "Hotel or drop-off address" : "Hotel or pickup address"} optional placeholder="e.g. Shangri-La Hambantota" />
          <Input id={`${id}-luggage`} name="luggage" label="Luggage" optional placeholder="e.g. 2 large cases, 1 surfboard" />

          <div className="space-y-4 border-t border-brand-50 pt-4">
            <Input id={`${id}-name`} name="leadName" label="Full name" autoComplete="name" error={errors.leadName} />
            <Input id={`${id}-phone`} name="leadPhone" label="WhatsApp number" type="tel" autoComplete="tel" placeholder="+" hint="With country code, e.g. +44 7700 900123" error={errors.leadPhone} />
            <Input id={`${id}-email`} name="leadEmail" label="Email" type="email" autoComplete="email" error={errors.leadEmail} />
            <div>
              <label htmlFor={`${id}-notes`} className="text-sm font-semibold">Anything else? <span className="font-normal text-ink/45">(optional)</span></label>
              <textarea id={`${id}-notes`} name="notes" rows={2} maxLength={1000} placeholder="Child seat, a stop on the way…"
                className="mt-1.5 w-full rounded-2xl px-4 py-3 outline-none ring-1 ring-brand-100 placeholder:text-ink/40 focus:ring-2 focus:ring-brand-500" />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-2xl bg-brand-900 p-4 text-white">
            <div>
              <p className="text-xs text-white/65">{route ? `${vehicle === "van" ? "Van" : "Car"} · per vehicle` : "Choose a place to see the price"}</p>
              <p className="text-2xl font-bold tabular-nums">{route ? money.format(transferPrice(route, passengers)) : "–"}</p>
              {route && <ChargedIn amount={transferPrice(route, passengers)} className="text-white/70!" />}
            </div>
            <button type="submit" disabled={pending}
              className="flex items-center gap-2 rounded-full bg-coral-500 px-5 py-3 font-semibold text-white transition hover:bg-coral-600 disabled:opacity-70">
              {pending ? <Loader2 className="size-5 animate-spin" /> : null} Request transfer
            </button>
          </div>
          <p className="text-center text-xs text-ink/50">{airport.meeting} Pay the driver at the end, in cash or by card.</p>
        </form>
      </section>
    </div>
  );
}

function Input({ id, name, label, optional, hint, error, icon: Icon, ...rest }: {
  id: string;
  name: string;
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  icon?: React.ComponentType<{ className?: string }>;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label} {optional && <span className="font-normal text-ink/45">(optional)</span>}
      </label>
      <div className="relative mt-1.5">
        {Icon && <Icon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink/40" />}
        <input id={id} name={name} required={!optional} aria-invalid={!!error} aria-describedby={describedBy} {...rest}
          className={`w-full rounded-2xl bg-white py-3 pr-4 outline-none ring-1 transition placeholder:text-ink/40 focus:ring-2 ${Icon ? "pl-10" : "pl-4"} ${
            error ? "ring-coral-500 focus:ring-coral-500" : "ring-brand-100 hover:ring-brand-500/50 focus:ring-brand-500"
          }`} />
      </div>
      {error ? <p id={`${id}-error`} className="mt-1 text-xs text-coral-600">{error}</p>
        : hint && <p id={`${id}-hint`} className="mt-1 text-xs text-ink/50">{hint}</p>}
    </div>
  );
}

function StepButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick}
      className="grid size-9 place-items-center rounded-full ring-1 ring-brand-100 transition hover:ring-brand-500 disabled:opacity-35">
      {children}
    </button>
  );
}
