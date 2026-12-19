"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { submitDetails, type DetailsState } from "@/app/(site)/checkout/actions";

type Props = {
  selection: { departure: string; adults: number; children: number; extras: string[] };
  defaults: { name?: string | null; email?: string | null };
  /** "Mon 14 Dec, 08:00" while free cancellation is still open, otherwise null. */
  freeCancelUntil: string | null;
};

export function TravellerDetailsForm({ selection, defaults, freeCancelUntil }: Props) {
  const [state, action, pending] = useActionState<DetailsState, FormData>(submitDetails, {});
  const v = (k: string, fallback = "") => state.values?.[k] ?? fallback;
  const err = (k: string) => state.errors?.[k];

  return (
    <form action={action} noValidate className="mt-6 rounded-card bg-white p-6 shadow-sm ring-1 ring-ink/5 sm:p-8">
      <h2 className="text-xl font-bold text-brand-900">Lead traveller</h2>
      <p className="mt-1 text-sm text-ink/60">We&apos;ll use these details to confirm your booking on WhatsApp.</p>

      {state.message && (
        <p role="alert" className="mt-4 flex gap-2 rounded-xl bg-coral-500/10 p-3 text-sm text-coral-600">
          <AlertCircle className="mt-0.5 size-4 shrink-0" /> {state.message}
        </p>
      )}

      <input type="hidden" name="departure" value={selection.departure} />
      <input type="hidden" name="adults" value={selection.adults} />
      <input type="hidden" name="children" value={selection.children} />
      <input type="hidden" name="extras" value={selection.extras.join(",")} />
      {/* Honeypot for spam bots. display:none so browser autofill never fills it
          (an off-screen "Website" box got autofilled and blocked real bookings). */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field name="leadName" label="Full name" error={err("leadName")} required
          input={{ defaultValue: v("leadName", defaults.name ?? ""), autoComplete: "name" }} />
        <Field name="leadEmail" label="Email" error={err("leadEmail")} required
          input={{ type: "email", defaultValue: v("leadEmail", defaults.email ?? ""), autoComplete: "email" }} />
        <Field name="leadPhone" label="WhatsApp number" hint="With country code, e.g. +44 7700 900123" error={err("leadPhone")} required
          input={{ type: "tel", defaultValue: v("leadPhone"), autoComplete: "tel", inputMode: "tel", placeholder: "+" }} />
        <Field name="leadCountry" label="Country" error={err("leadCountry")}
          input={{ defaultValue: v("leadCountry"), autoComplete: "country-name" }} />
        <div className="sm:col-span-2">
          <Field name="pickupLocation" label="Pickup location" hint="Hotel name or address. Not sure yet? Leave it blank." error={err("pickupLocation")}
            input={{ defaultValue: v("pickupLocation") }} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="specialRequest" className="text-sm font-medium">Anything we should know? <span className="font-normal text-ink/50">(optional)</span></label>
          <textarea id="specialRequest" name="specialRequest" rows={3} maxLength={1000} defaultValue={v("specialRequest")}
            placeholder="Dietary needs, children's ages, mobility, celebrations…"
            className="mt-1.5 w-full rounded-xl px-3.5 py-2.5 ring-1 ring-brand-100 outline-none transition placeholder:text-ink/40 hover:ring-brand-500/50 focus:ring-2 focus:ring-brand-500" />
        </div>
      </div>

      <label className="mt-5 flex items-start gap-3 text-sm">
        <input type="checkbox" name="agree" className="mt-0.5 size-4 accent-brand-700" aria-invalid={!!err("agree")} />
        <span>
          I understand this is a booking request: my seats are held while RJ Global Travels confirms on WhatsApp.{" "}
          {freeCancelUntil
            ? <>I can cancel for free until {freeCancelUntil} (Sri Lanka time).</>
            : <>This tour starts soon, so free cancellation no longer applies.</>}
          {err("agree") && <span className="mt-1 block text-coral-600">{err("agree")}</span>}
        </span>
      </label>

      <button type="submit" disabled={pending}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-coral-500 px-4 py-4 text-lg font-semibold text-white shadow-lg shadow-coral-600/20 transition hover:bg-coral-600 disabled:opacity-70">
        {pending ? <><Loader2 className="size-5 animate-spin" /> Holding your seats…</> : "Request booking — pay nothing now"}
      </button>
    </form>
  );
}

function Field({ name, label, hint, error, required, input }: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  input: React.InputHTMLAttributes<HTMLInputElement>;
}) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={name} className="text-sm font-semibold">
        {label} {!required && <span className="font-normal text-ink/50">(optional)</span>}
      </label>
      <input id={name} name={name} required={required} aria-invalid={!!error} aria-describedby={describedBy} {...input}
        className={`mt-1.5 w-full rounded-xl px-3.5 py-2.5 outline-none ring-1 transition placeholder:text-ink/40 focus:ring-2 ${
          error ? "ring-coral-500 focus:ring-coral-500" : "ring-brand-100 hover:ring-brand-500/50 focus:ring-brand-500"
        }`} />
      {hint && !error && <p id={`${name}-hint`} className="mt-1 text-xs text-ink/50">{hint}</p>}
      {error && <p id={`${name}-error`} className="mt-1 text-xs text-coral-600">{error}</p>}
    </div>
  );
}
