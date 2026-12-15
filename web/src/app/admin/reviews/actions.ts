"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { recalcTourRating } from "@/lib/reviews";

const schema = z.object({ id: z.string().min(1).max(40), published: z.enum(["true", "false"]) });

// Server actions are public endpoints: always re-check the role here.
export async function setReviewPublishedAction(formData: FormData) {
  await requireRole("ADMIN", "/admin/reviews");
  const { id, published } = schema.parse({ id: formData.get("id"), published: formData.get("published") });

  const review = await db.$transaction(async (tx) => {
    const r = await tx.review.update({
      where: { id },
      data: { published: published === "true" },
      select: { tourId: true, tour: { select: { slug: true } } },
    });
    await recalcTourRating(r.tourId, tx);
    return r;
  });

  updateTag(`tour:${review.tour.slug}`);
  updateTag("tours");
  revalidatePath("/admin/reviews");
}
