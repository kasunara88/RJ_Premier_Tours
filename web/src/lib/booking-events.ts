/** Fired by the header's "Book now" on a tour page; the booking sheet opens and cancels it. */
export const OPEN_BOOKING_EVENT = "rj:open-booking";

/** Ask the tour page to open its booking sheet. Returns true if a sheet opened. */
export function requestOpenBooking() {
  return !window.dispatchEvent(new Event(OPEN_BOOKING_EVENT, { cancelable: true }));
}
