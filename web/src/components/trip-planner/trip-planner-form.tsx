"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import {
  AlertCircle, ArrowLeft, ArrowRight, BedDouble, CalendarDays, Check, CheckCircle2, Clock, Gauge, Loader2,
  MapPin, Moon, Send, ShieldCheck, Sparkles, Users,
} from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { GuestStepper } from "@/components/ui/guest-stepper";
import { Select, type SelectOption } from "@/components/ui/select";
import { WhatsAppIcon } from "@/components/whatsapp";
import { whatsappLink } from "@/lib/whatsapp";
import { countries, type CountryCode } from "@/config/countries";
import { hotelLevels, interestsIn, labelOf, tripBudgets, tripPaces, tripPlaces, tripPlanner } from "@/config/trip-planner";
import { describeInterests, describeWhen, describeWhere, describeWho, nightsBetween, type TripSummaryInput } from "@/lib/trip-summary";
import { submitTripRequest, type TripState } from "@/app/(site)/plan-trip/actions";

const STEPS = [
  { title: "When", heading: "Which country, and when?", icon: CalendarDays },
  { title: "Who", heading: "Who's coming?", icon: Users },
  { title: "Where", heading: "Where would you like to go?", icon: MapPin },
  { title: "Style", heading: "How do you like to travel?", icon: BedDouble },
  { title: "You", heading: "Where should we send your plan?", icon: Send },
] as const;

type Props = {
  months: SelectOption[];
  presetCountry: CountryCode;
  presetPlaces: string[];
  defaults: { name: string; email: string };
};

export function TripPlannerForm({ months, presetCountry, presetPlaces, defaults }: Props) {
  const [state, formAction, pending] = useActionState<TripState, FormData>(submitTripRequest, { status: "idle" });

  const [step, setStep] = useState(0);
  const [visited, setVisited] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  // Trip answers kept in state so the summary can update as people choose.
  const [dateMode, setDateMode] = useState<"exact" | "flexible">("exact");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [travelMonth, setTravelMonth] = useState("");
  const [nights, setNights] = useState(10);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [childAges, setChildAges] = useState("");
  const [country, setCountry] = useState<CountryCode>(presetCountry);
  const [places, setPlaces] = useState<string[]>(presetPlaces);
  const [suggestPlaces, setSuggestPlaces] = useState(false);
  const [interests, setInterests] = useState<string[]>([]);
  const [hotelLevel, setHotelLevel] = useState("");
  const [pace, setPace] = useState("");
  const [budget, setBudget] = useState("");
  // Contact fields are controlled too: React clears plain fields after a send,
  // and we must keep what people typed if the server asks them to fix something.
  const [contact, setContact] = useState({ leadName: defaults.name, leadEmail: defaults.email, leadPhone: "", leadCountry: "", notes: "" });
  const field = (k: keyof typeof contact) => ({
    value: contact[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setContact((c) => ({ ...c, [k]: e.target.value }));
      clearError(k);
    },
  });

  const cardRef = useRef<HTMLDivElement>(null);

  // When the server sends back errors, show them and open the step they are on.
  const [prevState, setPrevState] = useState(state);
  if (state !== prevState) {
    setPrevState(state);
    if (state.status === "error") {
      setErrors(state.errors);
      setStep(state.step);
    }
  }

  const trip: TripSummaryInput = {
    country,
    startDate: dateMode === "exact" ? startDate : null,
    endDate: dateMode === "exact" ? endDate : null,
    travelMonth: dateMode === "flexible" ? travelMonth : null,
    nights: dateMode === "flexible" ? nights : null,
    adults, children, childAges, places, suggestPlaces, interests, hotelLevel, pace, budget,
  };

  /** Places and some interests belong to one country, so they start again. */
  function pickCountry(c: CountryCode) {
    if (c === country) return;
    setCountry(c);
    setPlaces([]);
    setInterests((l) => l.filter((v) => interestsIn(c).some((i) => i.value === v)));
  }

  function clearError(...keys: string[]) {
    if (keys.some((k) => errors[k])) setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !keys.includes(k))));
  }

  /** Checks the current step in the browser; the server checks everything again. */
  function validate(i: number) {
    const e: Record<string, string> = {};
    if (i === 0) {
      if (dateMode === "exact") {
        if (!startDate) e.startDate = "Please choose your arrival date.";
        if (!endDate) e.endDate = "Please choose your departure date.";
        else if (startDate && nightsBetween(startDate, endDate) < 1) e.endDate = "Departure must be after arrival.";
        else if (startDate && nightsBetween(startDate, endDate) > tripPlanner.maxNights)
          e.endDate = `For trips over ${tripPlanner.maxNights} nights, message us on WhatsApp.`;
      } else if (!travelMonth) e.travelMonth = "Please choose the month you'd like to travel.";
    }
    if (i === 2 && places.length === 0 && !suggestPlaces) e.places = "Pick at least one place, or tick “suggest for me”.";
    if (i === 3) {
      if (!hotelLevel) e.hotelLevel = "Please choose a hotel style.";
      if (!pace) e.pace = "Please choose a pace.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function goTo(i: number) {
    setStep(i);
    setVisited((v) => Math.max(v, i));
    const top = cardRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 80) cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    // Move keyboard focus to the new step's heading.
    requestAnimationFrame(() => cardRef.current?.querySelector<HTMLElement>(`#step-${i}-heading`)?.focus({ preventScroll: true }));
  }

  function next() {
    if (validate(step)) goTo(step + 1);
  }

  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  /* ── Sent! ── */
  if (state.status === "sent") {
    const wa = whatsappLink(state.whatsappMessage, state.country);
    return (
      <div className="animate-fade-up mx-auto max-w-2xl rounded-card bg-white p-8 text-center shadow-sm ring-1 ring-ink/5 sm:p-12" role="status">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-palm-600/10 text-palm-600">
          <CheckCircle2 className="size-9" />
        </span>
        <h2 className="mt-6 text-3xl text-brand-900">Your trip request is in!</h2>
        <p className="mt-3 text-lg text-ink/70">
          Reference <span className="font-mono font-semibold text-brand-700">{state.reference}</span>
        </p>
        <p className="mx-auto mt-4 max-w-md text-ink/70">
          A local planner will look at your answers and get back to you within {tripPlanner.replyWithinHours} hours on WhatsApp
          or at <span className="font-medium text-ink">{state.email}</span>, with ideas and a price. It&apos;s free, with no obligation.
        </p>
        {wa && (
          <div className="mt-8 rounded-2xl bg-sand-50 p-5">
            <p className="text-sm text-ink/70">Want a faster reply? Send your trip details to us on WhatsApp now:</p>
            <a href={wa} target="_blank" rel="noopener noreferrer"
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-[#1ebe5a]">
              <WhatsAppIcon /> Send on WhatsApp
            </a>
          </div>
        )}
        <Link href="/tours" className="mt-6 inline-block font-semibold text-brand-700 hover:text-brand-500">
          Browse tours while you wait →
        </Link>
      </div>
    );
  }

  const last = step === STEPS.length - 1;
  const errorBox = (key: string) =>
    errors[key] && (
      <p id={`${key}-error`} role="alert" className="mt-2 flex items-center gap-1.5 text-sm text-coral-600">
        <AlertCircle className="size-4 shrink-0" /> {errors[key]}
      </p>
    );

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div ref={cardRef} className="scroll-mt-24 overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-ink/5">
        {/* Progress */}
        <nav aria-label="Trip planner steps" className="border-b border-ink/5 px-5 pt-5 pb-4 sm:px-8">
          <p className="text-sm font-medium text-ink/60">Step {step + 1} of {STEPS.length}</p>
          <ol className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2">
            {STEPS.map((s, i) => {
              const done = i < step;
              const reachable = i <= visited && i !== step;
              return (
                <li key={s.title}>
                  <button
                    type="button"
                    disabled={!reachable}
                    onClick={() => goTo(i)}
                    aria-current={i === step ? "step" : undefined}
                    className="group w-full text-left disabled:cursor-default"
                  >
                    <span className={`block h-1.5 rounded-full transition-colors ${i <= step ? "bg-brand-700" : "bg-brand-100"}`} />
                    <span className={`mt-2 flex items-center gap-1 text-xs font-semibold sm:text-sm ${
                      i === step ? "text-brand-900" : done ? "text-brand-700 group-enabled:group-hover:underline" : "text-ink/40"
                    }`}>
                      {done && <Check className="hidden size-3.5 sm:block" />} {s.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <form
          action={formAction}
          noValidate
          onKeyDown={(e) => {
            // Enter in a text box moves on instead of sending the form early.
            if (e.key === "Enter" && !last && (e.target as HTMLElement).tagName === "INPUT") {
              e.preventDefault();
              next();
            }
          }}
          onSubmit={(e) => {
            if (!last) {
              e.preventDefault();
              next();
            }
          }}
        >
          <input type="hidden" name="country" value={country} />
          <input type="hidden" name="dateMode" value={dateMode} />
          <input type="hidden" name="places" value={places.join("|")} />
          <input type="hidden" name="interests" value={interests.join("|")} />
          {/* Honeypot for spam bots. display:none so browser autofill never fills it
              (an off-screen "Website" box got autofilled and blocked real bookings). */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

          {STEPS.map((s, i) => (
            <fieldset key={s.title} hidden={i !== step} className={`px-5 py-7 sm:px-8 ${i === step ? "animate-fade-up" : ""}`}>
              <legend className="sr-only">{s.heading}</legend>
              <h2 id={`step-${i}-heading`} tabIndex={-1} className="flex items-center gap-3 text-2xl text-brand-900 outline-none sm:text-3xl">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <s.icon className="size-5" />
                </span>
                {s.heading}
              </h2>

              {/* 1 · When */}
              {i === 0 && (
                <div className="mt-6">
                  <div role="radiogroup" aria-label="Country" className="mb-6 grid grid-cols-2 gap-3">
                    {Object.values(countries).map((c) => (
                      <button key={c.code} type="button" role="radio" aria-checked={country === c.code} onClick={() => pickCountry(c.code)}
                        className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 font-semibold transition ${
                          country === c.code ? "bg-brand-50 text-brand-900 ring-2 ring-brand-700" : "text-ink/70 ring-1 ring-brand-100 hover:ring-brand-500/50"
                        }`}>
                        <span aria-hidden>{c.flag}</span> {c.name}
                      </button>
                    ))}
                  </div>
                  <div role="radiogroup" aria-label="Dates" className="inline-flex rounded-full bg-sand-100 p-1">
                    {(["exact", "flexible"] as const).map((m) => (
                      <button key={m} type="button" role="radio" aria-checked={dateMode === m}
                        onClick={() => { setDateMode(m); clearError("startDate", "endDate", "travelMonth"); }}
                        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${dateMode === m ? "bg-white text-brand-900 shadow-sm" : "text-ink/60 hover:text-ink"}`}>
                        {m === "exact" ? "I know my dates" : "I'm flexible"}
                      </button>
                    ))}
                  </div>

                  {dateMode === "exact" ? (
                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                      <div>
                        <DatePicker name="startDate" label={`Arrival in ${countries[country].name}`} placeholder="Choose a date" clearLabel="Clear"
                          maxDaysAhead={540} invalid={!!errors.startDate}
                          onValueChange={(v) => {
                            setStartDate(v);
                            clearError("startDate");
                            if (endDate && v && endDate <= v) setEndDate("");
                          }} />
                        {errorBox("startDate")}
                      </div>
                      <div>
                        <DatePicker key={startDate /* new arrival = fresh calendar */} name="endDate" label="Departure"
                          placeholder="Choose a date" clearLabel="Clear" defaultValue={endDate} maxDaysAhead={600}
                          minDate={startDate ? addDay(startDate) : undefined} invalid={!!errors.endDate}
                          onValueChange={(v) => { setEndDate(v); clearError("endDate"); }} />
                        {errorBox("endDate")}
                      </div>
                      {startDate && endDate && nightsBetween(startDate, endDate) > 0 && (
                        <p className="flex items-center gap-2 text-sm font-medium text-brand-700 sm:col-span-2">
                          <Clock className="size-4" /> {nightsBetween(startDate, endDate)} nights in {countries[country].name}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                      <div>
                        <Select name="travelMonth" label="Month" options={[{ value: "", label: "Choose a month" }, ...months]}
                          onValueChange={(v) => { setTravelMonth(v); clearError("travelMonth"); }} />
                        {errorBox("travelMonth")}
                      </div>
                      <GuestStepper name="nights" label="About how many nights?" defaultValue={10} min={1} max={tripPlanner.maxNights}
                        unit={["night", "nights"]} sideText="Nights" icon={Moon} onValueChange={(v) => setNights(v ?? 10)} />
                    </div>
                  )}
                  <p className="mt-6 text-sm text-ink/60">
                    Most guests spend 7 to 14 nights. Not sure yet? Choose &ldquo;I&apos;m flexible&rdquo; and we&apos;ll suggest the best time to go.
                  </p>
                </div>
              )}

              {/* 2 · Who */}
              {i === 1 && (
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <GuestStepper name="adults" label="Adults" defaultValue={2} min={1} max={50} unit={["adult", "adults"]} sideText="Age 12+"
                    onValueChange={(v) => setAdults(v ?? 1)} />
                  <GuestStepper name="children" label="Children" defaultValue={0} min={0} max={30} unit={["child", "children"]} sideText="Under 12"
                    onValueChange={(v) => setChildren(v ?? 0)} />
                  {children > 0 && (
                    <label className="block sm:col-span-2">
                      <span className="text-sm font-semibold">Children&apos;s ages <span className="font-normal text-ink/50">(helps us plan seats and rooms)</span></span>
                      <input name="childAges" value={childAges} onChange={(e) => setChildAges(e.target.value)} maxLength={100}
                        placeholder="e.g. 4 and 9" className={inputClass} />
                    </label>
                  )}
                </div>
              )}

              {/* 3 · Where & what */}
              {i === 2 && (
                <div className="mt-6 space-y-8">
                  <div>
                    <p className="text-sm text-ink/60">Tick everywhere you&apos;d like to see. We&apos;ll work out the best route.</p>
                    <div className="mt-4 space-y-4" aria-describedby={errors.places ? "places-error" : undefined}>
                      {tripPlaces[country].map((g) => (
                        <div key={g.region}>
                          <p className="text-xs font-semibold uppercase tracking-wider text-ink/50">{g.region}</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {g.places.map((p) => (
                              <Chip key={p} pressed={places.includes(p)}
                                onClick={() => { setPlaces((l) => toggle(l, p)); clearError("places"); }}>
                                {p}
                              </Chip>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-2xl bg-gold-300/20 px-4 py-3 text-sm font-medium text-brand-900">
                      <input type="checkbox" name="suggestPlaces" checked={suggestPlaces}
                        onChange={(e) => { setSuggestPlaces(e.target.checked); clearError("places"); }}
                        className="size-4 accent-brand-700" />
                      <Sparkles className="size-4 text-gold-700" /> Not sure? Suggest places for me
                    </label>
                    {errorBox("places")}
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-brand-900">What do you enjoy? <span className="text-sm font-normal text-ink/50">(optional)</span></h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {interestsIn(country).map((t) => (
                        <Chip key={t.value} pressed={interests.includes(t.value)} onClick={() => setInterests((l) => toggle(l, t.value))}>
                          <span aria-hidden>{t.emoji}</span> {t.label}
                        </Chip>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 4 · Style */}
              {i === 3 && (
                <div className="mt-6 space-y-8">
                  <RadioCards name="hotelLevel" label="Where would you like to stay?" options={hotelLevels} value={hotelLevel}
                    error={errorBox("hotelLevel")} onChange={(v) => { setHotelLevel(v); clearError("hotelLevel"); }} />
                  <RadioCards name="pace" label="What pace suits you?" options={tripPaces} value={pace}
                    error={errorBox("pace")} onChange={(v) => { setPace(v); clearError("pace"); }} />
                  <div role="radiogroup" aria-labelledby="budget-label">
                    <p id="budget-label" className="font-semibold text-brand-900">
                      Rough budget per person <span className="text-sm font-normal text-ink/50">(optional, excluding flights)</span>
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {[...tripBudgets, { value: "", label: "Not sure yet" }].map((b) => (
                        <label key={b.value || "none"}
                          className="cursor-pointer rounded-full px-4 py-2 text-sm font-medium ring-1 ring-brand-100 transition hover:ring-brand-500/50 has-checked:bg-brand-700 has-checked:text-white has-checked:ring-brand-700 has-focus-visible:ring-2 has-focus-visible:ring-brand-500">
                          <input type="radio" name="budget" value={b.value} checked={budget === b.value} onChange={() => setBudget(b.value)} className="sr-only" />
                          {b.label}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 5 · Contact */}
              {i === 4 && (
                <div className="mt-6">
                  {state.status === "error" && state.message && (
                    <p role="alert" className="mb-5 flex gap-2 rounded-xl bg-coral-500/10 p-3 text-sm text-coral-600">
                      <AlertCircle className="mt-0.5 size-4 shrink-0" /> {state.message}
                    </p>
                  )}
                  <div className="mb-6 lg:hidden"><Summary trip={trip} /></div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TextField name="leadName" label="Full name" autoComplete="name" {...field("leadName")} error={errors.leadName} required />
                    <TextField name="leadEmail" label="Email" type="email" autoComplete="email" {...field("leadEmail")} error={errors.leadEmail} required />
                    <TextField name="leadPhone" label="WhatsApp number" type="tel" autoComplete="tel" inputMode="tel" placeholder="+"
                      hint="With country code, e.g. +44 7700 900123" {...field("leadPhone")} error={errors.leadPhone} required />
                    <TextField name="leadCountry" label="Country you live in" autoComplete="country-name" {...field("leadCountry")} error={errors.leadCountry} />
                    <label className="block sm:col-span-2">
                      <span className="text-sm font-semibold">Anything else? <span className="font-normal text-ink/50">(optional)</span></span>
                      <textarea name="notes" rows={4} maxLength={2000} {...field("notes")}
                        placeholder="Honeymoon, a birthday, must-see places, food needs, mobility…"
                        className={`${inputClass} resize-y`} />
                    </label>
                  </div>
                  <p className="mt-5 flex items-start gap-2 text-sm text-ink/60">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-palm-600" />
                    Free and no obligation. We only use your details to plan this trip with you.
                  </p>
                </div>
              )}
            </fieldset>
          ))}

          {/* Back / Continue */}
          <div className="flex items-center justify-between gap-3 border-t border-ink/5 bg-sand-50/60 px-5 py-4 sm:px-8">
            {step > 0 ? (
              <button type="button" onClick={() => goTo(step - 1)}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-semibold text-ink/70 transition hover:bg-white hover:text-ink">
                <ArrowLeft className="size-4" /> Back
              </button>
            ) : <span />}
            {last ? (
              <button type="submit" disabled={pending}
                className="inline-flex items-center gap-2 rounded-full bg-coral-500 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-coral-600 disabled:opacity-70">
                {pending ? <><Loader2 className="size-5 animate-spin" /> Sending…</> : <>Send my trip request <Send className="size-4" /></>}
              </button>
            ) : (
              <button type="button" onClick={next}
                className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-brand-900">
                Continue <ArrowRight className="size-4" />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Live summary (desktop) */}
      <aside className="hidden space-y-4 lg:sticky lg:top-24 lg:block">
        <Summary trip={trip} />
        <ul className="space-y-3 rounded-card bg-brand-900 p-6 text-sm text-white/85">
          {[
            "Planned by locals who know the roads and the best stays",
            `A reply within ${tripPlanner.replyWithinHours} hours, with ideas and a price`,
            "Free and no obligation. Change anything before you book",
          ].map((t) => (
            <li key={t} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-gold-300" /> {t}</li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

const inputClass =
  "mt-2 w-full rounded-xl bg-white px-3.5 py-2.5 ring-1 ring-brand-100 outline-none transition placeholder:text-ink/40 hover:ring-brand-500/50 focus:ring-2 focus:ring-brand-500";

function addDay(key: string) {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium ring-1 transition ${
        pressed ? "bg-brand-700 text-white ring-brand-700" : "bg-white text-ink/80 ring-brand-100 hover:ring-brand-500/50"
      }`}>
      {pressed && <Check className="size-4" />} {children}
    </button>
  );
}

function RadioCards({ name, label, options, value, onChange, error }: {
  name: string;
  label: string;
  options: readonly { value: string; label: string; hint: string }[];
  value: string;
  onChange: (v: string) => void;
  error: React.ReactNode;
}) {
  return (
    <div role="radiogroup" aria-labelledby={`${name}-label`} aria-describedby={error ? `${name}-error` : undefined}>
      <p id={`${name}-label`} className="font-semibold text-brand-900">{label}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {options.map((o) => (
          <label key={o.value}
            className="relative cursor-pointer rounded-2xl p-4 ring-1 ring-brand-100 transition hover:ring-brand-500/50 has-checked:bg-brand-50 has-checked:ring-2 has-checked:ring-brand-700 has-focus-visible:ring-2 has-focus-visible:ring-brand-500">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="peer sr-only" />
            <span className="block font-semibold text-brand-900">{o.label}</span>
            <span className="mt-1 block text-sm text-ink/60">{o.hint}</span>
            <Check className="absolute top-4 right-4 hidden size-5 text-brand-700 peer-checked:block" />
          </label>
        ))}
      </div>
      {error}
    </div>
  );
}

function TextField({ name, label, hint, error, ...input }: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">
        {label} {!input.required && <span className="font-normal text-ink/50">(optional)</span>}
      </span>
      <input name={name} aria-invalid={!!error || undefined} aria-describedby={error ? `${name}-error` : undefined}
        className={`${inputClass} ${error ? "ring-2 ring-coral-500" : ""}`} {...input} />
      {hint && !error && <span className="mt-1.5 block text-xs text-ink/50">{hint}</span>}
      {error && (
        <span id={`${name}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm text-coral-600">
          <AlertCircle className="size-4 shrink-0" /> {error}
        </span>
      )}
    </label>
  );
}

function Summary({ trip }: { trip: TripSummaryInput }) {
  const rows = [
    { icon: CalendarDays, label: "When", value: describeWhen(trip) },
    { icon: Users, label: "Who", value: describeWho(trip) },
    { icon: MapPin, label: "Where", value: describeWhere(trip) },
    { icon: Sparkles, label: "Interests", value: describeInterests(trip) },
    { icon: BedDouble, label: "Hotels", value: labelOf(hotelLevels, trip.hotelLevel) },
    { icon: Gauge, label: "Pace", value: labelOf(tripPaces, trip.pace) },
    { icon: Clock, label: "Budget", value: trip.budget ? `${labelOf(tripBudgets, trip.budget)} pp` : "" },
  ];
  return (
    <div className="rounded-card bg-white p-6 shadow-sm ring-1 ring-ink/5">
      <h2 className="text-lg font-semibold text-brand-900">Your trip</h2>
      <dl className="mt-4 space-y-3 text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex gap-3">
            <r.icon className="mt-0.5 size-4 shrink-0 text-brand-500" />
            <div className="min-w-0">
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink/45">{r.label}</dt>
              <dd className={r.value ? "text-ink" : "text-ink/35"}>{r.value || "Not chosen yet"}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}
