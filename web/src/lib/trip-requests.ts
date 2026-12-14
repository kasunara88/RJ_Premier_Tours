import "server-only";
import { randomInt } from "node:crypto";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { tripPlanner } from "@/config/trip-planner";

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I mix-ups

function newReference() {
  let s = "";
  for (let i = 0; i < 6; i++) s += REF_ALPHABET[randomInt(REF_ALPHABET.length)];
  return `TP-${s}`;
}

/** Today's date in Sri Lanka as "YYYY-MM-DD". */
export function todayInColombo() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date());
}

export type NewTripRequest = {
  startDate: string | null;
  endDate: string | null;
  travelMonth: string | null;
  nights: number | null;
  adults: number;
  children: number;
  childAges: string | null;
  places: string[];
  suggestPlaces: boolean;
  interests: string[];
  hotelLevel: string;
  pace: string;
  budget: string | null;
  leadName: string;
  leadEmail: string;
  leadPhone: string;
  leadCountry: string | null;
  notes: string | null;
  userId: string | null;
};

export async function createTripRequest(
  r: NewTripRequest,
): Promise<{ ok: true; reference: string } | { ok: false; reason: "too_many" }> {
  const since = new Date(Date.now() - 24 * 3600_000);
  const recent = await db.tripRequest.count({ where: { leadEmail: r.leadEmail, createdAt: { gte: since } } });
  if (recent >= tripPlanner.maxRequestsPerEmailPerDay) return { ok: false, reason: "too_many" };

  const asDate = (key: string | null) => (key ? new Date(`${key}T00:00:00Z`) : null);

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const created = await db.tripRequest.create({
        data: { ...r, reference: newReference(), startDate: asDate(r.startDate), endDate: asDate(r.endDate) },
        select: { reference: true },
      });
      return { ok: true, reference: created.reference };
    } catch (e) {
      // Reference already taken (very rare): try another one.
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") continue;
      throw e;
    }
  }
  throw new Error("Could not create a unique trip reference");
}
