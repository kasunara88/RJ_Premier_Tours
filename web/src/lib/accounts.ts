import "server-only";
import { db } from "@/lib/db";

/**
 * Attach bookings, trip requests and transfer requests made as a guest to the account with the same
 * email. Only call this once the email is verified (after sign-in): matching on a
 * typed-in email alone would let anyone see someone else's trips.
 */
export async function linkGuestHistory(userId: string, email: string) {
  const match = { userId: null, leadEmail: { equals: email.trim(), mode: "insensitive" as const } };
  await db.$transaction([
    db.booking.updateMany({ where: match, data: { userId } }),
    db.tripRequest.updateMany({ where: match, data: { userId } }),
    db.transferRequest.updateMany({ where: match, data: { userId } }),
  ]);
}

/** "sarah.smith@gmail.com" → "s•••@gmail.com", so a page can name the inbox without showing it. */
export function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  if (!domain) return "your email";
  return `${name[0] ?? ""}•••@${domain}`;
}
