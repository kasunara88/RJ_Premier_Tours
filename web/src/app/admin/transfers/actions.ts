"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";

const schema = z.object({
  id: z.string().min(1).max(40),
  status: z.enum(["NEW", "CONFIRMED", "DONE", "CANCELLED"]),
});

// Server actions are public endpoints: always re-check the role here.
export async function updateTransferStatusAction(formData: FormData) {
  await requireRole("ADMIN", "/admin/transfers");
  const d = schema.parse({ id: formData.get("id"), status: formData.get("status") });
  await db.transferRequest.update({ where: { id: d.id }, data: { status: d.status } });
  revalidatePath("/admin/transfers");
}
