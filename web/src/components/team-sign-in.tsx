"use client";

import { useActionState, useId, useState } from "react";
import { AlertCircle, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { signInWithPassword, type PasswordSignInState } from "@/app/(site)/sign-in/actions";

/** Email + password sign-in for the RJ team. Tucked away so customers aren't offered a password. */
export function TeamSignIn({ callbackUrl, open }: { callbackUrl?: string; open: boolean }) {
  const [state, action, pending] = useActionState<PasswordSignInState, FormData>(signInWithPassword, {});
  const [show, setShow] = useState(false);
  const id = useId();

  return (
    <details open={open || !!state.error} className="group mt-6 border-t border-brand-100 pt-4">
      <summary className="flex cursor-pointer list-none items-center justify-center gap-1.5 text-sm text-ink/55 hover:text-brand-700 [&::-webkit-details-marker]:hidden">
        <KeyRound className="size-4" /> RJ team? Sign in with password
      </summary>

      <form action={action} className="mt-4 space-y-3 motion-safe:animate-[step-in_0.3s_ease-out_both]">
        {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}

        {state.error && (
          <p role="alert" className="flex items-start gap-2 rounded-lg bg-coral-500/10 p-3 text-sm text-coral-600">
            <AlertCircle className="mt-0.5 size-4 shrink-0" /> {state.error}
          </p>
        )}

        <div>
          <label htmlFor={`${id}-email`} className="text-sm font-medium">Team email</label>
          <input id={`${id}-email`} name="email" type="email" required autoComplete="username" defaultValue={state.email}
            className="mt-1 w-full rounded-lg px-3 py-3 ring-1 ring-brand-100 outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div>
          <label htmlFor={`${id}-password`} className="text-sm font-medium">Password</label>
          <div className="relative mt-1">
            <input id={`${id}-password`} name="password" type={show ? "text" : "password"} required autoComplete="current-password"
              className="w-full rounded-lg py-3 pr-12 pl-3 ring-1 ring-brand-100 outline-none focus:ring-2 focus:ring-brand-500" />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 grid w-12 place-items-center text-ink/50 hover:text-brand-700">
              {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={pending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 py-3 font-semibold text-white hover:bg-brand-900 disabled:opacity-70">
          {pending ? <Loader2 className="size-5 animate-spin" /> : <KeyRound className="size-5" />} Sign in to the team area
        </button>
        <p className="text-center text-xs text-ink/50">Team accounts are created by the site owner. Customers don&apos;t need a password.</p>
      </form>
    </details>
  );
}
