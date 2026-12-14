import { Check } from "lucide-react";

const STEPS = ["Your details", "Confirm on WhatsApp", "Enjoy your tour"];

/** Three-step progress for a booking. `current` is 0-based; past steps get a tick. */
export function BookingSteps({ current, className = "" }: { current: number; className?: string }) {
  return (
    <ol aria-label="Booking progress" className={`flex items-center gap-2 text-sm sm:gap-3 ${className}`}>
      {STEPS.map((label, i) => {
        const done = i < current;
        const now = i === current;
        return (
          <li key={label} aria-current={now ? "step" : undefined} className="flex min-w-0 items-center gap-2 sm:gap-3">
            {i > 0 && <span aria-hidden className={`h-px w-4 shrink-0 sm:w-8 ${done || now ? "bg-brand-700" : "bg-brand-100"}`} />}
            <span
              className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                done ? "bg-palm-600 text-white" : now ? "bg-brand-700 text-white ring-4 ring-brand-700/15" : "bg-white text-ink/40 ring-1 ring-brand-100"
              }`}
            >
              {done ? <Check className="size-4" aria-label="Done:" /> : i + 1}
            </span>
            <span className={`truncate ${now ? "font-semibold text-brand-900" : done ? "text-ink/70" : "text-ink/45"} ${now ? "" : "hidden sm:inline"}`}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
