import Link from "next/link";
import { CalendarDays, Check } from "lucide-react";
import { WhatsAppButton } from "@/components/whatsapp";
import { getCountry } from "@/config/countries";
import { tourEnquiry } from "@/lib/whatsapp";

/** Replaces the booking box on tours that have no fixed price yet: guests ask for a price instead. */
export function TourEnquiry({ title, country }: { title: string; country: string }) {
  const { name } = getCountry(country);
  return (
    <div className="rounded-card bg-white p-6 shadow-lg ring-1 ring-ink/5">
      <p className="text-sm text-ink/60">Private tour</p>
      <h2 className="font-display text-3xl text-brand-900">Price on request</h2>
      <p className="mt-3 text-ink/70">
        Tell us your date and how many people are coming. We&apos;ll reply with a clear price for your group.
      </p>
      <ul className="mt-5 space-y-2.5 text-sm text-ink/80">
        {["Only you and your own group", "Nothing to pay to ask", `Answered by our team for ${name}`].map((t) => (
          <li key={t} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-palm-600" /> {t}</li>
        ))}
      </ul>
      <WhatsAppButton country={country} message={tourEnquiry(title)} label="Ask for a price" className="mt-6 w-full rounded-full! py-3.5!" />
      <Link
        href={`/plan-trip?country=${country}`}
        className="mt-3 flex items-center justify-center gap-2 rounded-full px-5 py-3 font-semibold text-brand-700 ring-1 ring-brand-100 transition hover:bg-brand-50"
      >
        <CalendarDays className="size-4" /> Send your dates instead
      </Link>
    </div>
  );
}
