"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { cancelBooking, confirmBooking } from "@/lib/bookings";
import { requireRole } from "@/lib/auth-guards";

const idSchema = z.string().min(1).max(40);

// Server actions are public endpoints: always re-check the role here.
export async function confirmBookingAction(formData: FormData) {
  await requireRole("ADMIN", "/admin/bookings");
  await confirmBooking(idSchema.parse(formData.get("id")));
  revalidatePath("/admin/bookings");
}

export async function cancelBookingAction(formData: FormData) {
  await requireRole("ADMIN", "/admin/bookings");
  await cancelBooking(idSchema.parse(formData.get("id")));
  revalidatePath("/admin/bookings");
}
