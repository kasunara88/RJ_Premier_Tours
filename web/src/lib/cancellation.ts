import { timeLabelFor } from "@/config/countries";
import { formatDay, formatTime } from "@/lib/format";

export type CancellationTerms =
  | { free: true; until: string; hours: number; timeLabel: string }
  | { free: false; hours: number };

/**
 * Free cancellation ends `hours` before the tour starts. Bookings made (or
 * viewed) after that point must not promise a free cancellation any more.
 * Call only where reading the clock is allowed (inside a dynamic render).
 */
export function cancellationTerms(startsAt: Date, hours: number, timeZone: string, now = new Date()): CancellationTerms {
  const cancelBy = new Date(startsAt.getTime() - hours * 3_600_000);
  if (cancelBy <= now) return { free: false, hours };
  return { free: true, hours, timeLabel: timeLabelFor(timeZone), until: `${formatDay(cancelBy, timeZone)}, ${formatTime(cancelBy, timeZone)}` };
}

/** One line for summaries: "Free cancellation until Mon 14 Dec, 08:00". */
export function cancellationLine(t: CancellationTerms) {
  return t.free
    ? `Free cancellation until ${t.until} (${t.timeLabel})`
    : `Starts within ${t.hours} hours, so free cancellation no longer applies`;
}
