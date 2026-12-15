import type { Metadata } from "next";
import { MailCheck } from "lucide-react";

export const metadata: Metadata = { title: "Check your email" };

export default function VerifyPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-card bg-white p-8 text-center shadow-sm">
        <MailCheck className="mx-auto size-12 text-palm-600" />
        <h1 className="font-display mt-4 text-3xl text-brand-700">Check your email</h1>
        <p className="mt-2 text-ink/70">
          We sent you a sign-in link. It works once and expires in 24 hours.
        </p>
      </div>
    </main>
  );
}
