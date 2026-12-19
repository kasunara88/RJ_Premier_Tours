import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Mail } from "lucide-react";
import { signIn } from "@/auth";
import { getSession } from "@/lib/session";
import { TeamSignIn } from "@/components/team-sign-in";

// Waits for the login check before rendering, so private content never flashes.
export const instant = false;

export const metadata: Metadata = { title: "Sign in" };

const errorMessages: Record<string, string> = {
  Verification: "That sign-in link has expired or was already used. Please request a new one.",
  OAuthAccountNotLinked: "This email is already linked to another sign-in method.",
  AccessDenied: "Access denied.",
};

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  // Same-site paths only, so a link can't use sign-in to send people to another website.
  const raw = typeof params.callbackUrl === "string" ? params.callbackUrl : "";
  const callbackUrl = raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\") ? raw : "/account";
  const error = typeof params.error === "string" ? params.error : undefined;

  if ((await getSession())?.user) redirect(callbackUrl);

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-card bg-white p-8 shadow-sm">
        <h1 className="font-display text-3xl text-brand-700">Welcome to RJ Global Travels</h1>
        <p className="mt-2 text-ink/70">Sign in to manage your bookings and wishlist.</p>

        {error && (
          <p role="alert" className="mt-6 rounded-lg bg-coral-500/10 p-3 text-sm text-coral-600">
            {errorMessages[error] ?? "Something went wrong. Please try again."}
          </p>
        )}

        <form
          className="mt-8"
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: callbackUrl });
          }}
        >
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-brand-100 bg-white px-4 py-3 font-medium hover:bg-sand-50"
          >
            <GoogleLogo /> Continue with Google
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-sm text-ink/50">
          <span className="h-px flex-1 bg-brand-100" /> or <span className="h-px flex-1 bg-brand-100" />
        </div>

        <form
          action={async (formData: FormData) => {
            "use server";
            await signIn("resend", { email: formData.get("email"), redirectTo: callbackUrl });
          }}
        >
          <label htmlFor="email" className="text-sm font-medium">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="mt-1 w-full rounded-lg px-3 py-3 ring-1 ring-brand-100 outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="submit"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-coral-500 px-4 py-3 font-semibold text-white hover:bg-coral-600"
          >
            <Mail className="size-5" /> Email me a sign-in link
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-ink/50">
          No password needed. You can also book as a guest without an account.
        </p>

        <TeamSignIn
          callbackUrl={raw ? callbackUrl : undefined}
          open={callbackUrl.startsWith("/admin")}
        />
      </div>
    </main>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.34-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}
