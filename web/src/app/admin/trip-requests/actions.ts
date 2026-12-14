"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";

const schema = z.object({
  id: z.string().min(1).max(40),
  status: z.enum(["NEW", "IN_PROGRESS", "QUOTED", "BOOKED", "CLOSED"]),
  adminNotes: z.string().trim().max(4000).transform((s) => s || null),
});

// Server actions are public endpoints: always re-check the role here.
export async function updateTripRequestAction(formData: FormData) {
  await requireRole("ADMIN", "/admin/trip-requests");
  const d = schema.parse({
    id: formData.get("id"),
    status: formData.get("status"),
    adminNotes: formData.get("adminNotes") ?? "",
  });
  await db.tripRequest.update({ where: { id: d.id }, data: { status: d.status, adminNotes: d.adminNotes } });
  revalidatePath("/admin/trip-requests");
}
