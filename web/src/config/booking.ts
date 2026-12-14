/** Booking rules. Adjust to how fast your team confirms on WhatsApp. */
export const bookingRules = {
  /** How long a booking request holds its seats before it is confirmed. */
  holdHours: 12,
  /** Holds always end at least this long before the tour starts. */
  holdEndsBeforeStartMinutes: 60,
  /** Stops one person holding many departures at once (spam / seat hoarding). */
  maxPendingPerEmail: 2,
};
