"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { BLOCK_MONTHS_AHEAD, blockReasons, type BlockReason } from "@/config/blocked-dates";
import { isCountryCode, todayIn } from "@/config/countries";
import { requireRole } from "@/lib/auth-guards";
import { blockDates } from "@/lib/blocked-dates";
import { db } from "@/lib/db";

const PATH = "/admin/blocked-dates";

const schema = z.object({
  target: z.string().regex(/^(tour|country):[\w-]{1,40}$/),
  dates: z.array(z.iso.date()).min(1).max(366),
  reason: z.enum(Object.keys(blockReasons) as [BlockReason]),
  note: z.string().trim().max(200),
});

export type BlockResult = { ok: boolean; message: string };

// Server actions are public endpoints: always re-check the role here.
export async function blockDatesAction(input: z.input<typeof schema>): Promise<BlockResult> {
  await requireRole("ADMIN", PATH);
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Choose a tour and at least one day." };
  const { target, reason, note } = parsed.data;
  const [kind, id] = target.split(":");

  let country: string;
  if (kind === "tour") {
    const tour = await db.tour.findUnique({ where: { id }, select: { destination: { select: { country: true } } } });
    if (!tour) return { ok: false, message: "That tour no longer exists. Refresh the page and try again." };
    country = tour.destination.country;
  } else {
    if (!isCountryCode(id)) return { ok: false, message: "Choose a tour and at least one day." };
    country = id;
  }

  const today = todayIn(country);
  const last = new Date();
  last.setUTCMonth(last.getUTCMonth() + BLOCK_MONTHS_AHEAD + 1);
  const dates = [...new Set(parsed.data.dates)].sort();
  if (dates[0] < today || dates[dates.length - 1] > last.toISOString().slice(0, 10)) {
    return { ok: false, message: "One of those days can't be blocked. Pick days from today onwards." };
  }

  const added = await blockDates({ target: kind === "tour" ? { tourId: id } : { country }, dates, reason, note: note || null });
  revalidatePath(PATH);
  if (!added) return { ok: true, message: "Those days were already blocked." };
  return { ok: true, message: `${added} day${added === 1 ? " is" : "s are"} now blocked on our site.` };
}

export async function unblockDateAction(formData: FormData) {
  await requireRole("ADMIN", PATH);
  const id = z.string().min(1).max(40).parse(formData.get("id"));
  await db.blockedDate.deleteMany({ where: { id } }); // no error if someone else just removed it
  revalidatePath(PATH);
}
