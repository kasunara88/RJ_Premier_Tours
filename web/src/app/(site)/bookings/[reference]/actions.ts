"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { signIn } from "@/auth";
import { canReview, publicFirstName, recalcTourRating } from "@/lib/reviews";

const reviewSchema = z.object({
  reference: z.string().trim().toUpperCase().min(4).max(20),
  key: z.string().max(200).optional(),
  rating: z.number().int().min(1, "Please choose a star rating.").max(5),
  title: z.string().trim().max(80, "Keep the title under 80 characters.").optional(),
  body: z
    .string()
    .trim()
    .min(20, "Tell us a little more: at least 20 characters.")
    .max(1500, "Please keep it under 1,500 characters."),
  website: z.string().max(0).optional(), // honeypot: real people leave this empty
});

export type ReviewInput = z.input<typeof reviewSchema>;
export type ReviewResult =
  | { ok: true }
  | { ok: false; errors?: Partial<Record<"rating" | "body" | "title", string>>; message?: string };

/** Save a review for a finished booking. Access: the booking's secret key, or the account that owns it. */
export async function submitReview(input: ReviewInput): Promise<ReviewResult> {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0]);
      if (k === "rating" || k === "body" || k === "title") errors[k] ??= issue.message;
    }
    return Object.keys(errors).length ? { ok: false, errors } : { ok: false, message: "Something went wrong. Please try again." };
  }
  const { reference, key, rating, title, body } = parsed.data;

  const session = await getSession();
  const booking = await db.booking.findUnique({
    where: { reference },
    select: {
      id: true, userId: true, accessToken: true, status: true, leadName: true, leadCountry: true, tourId: true,
      availability: { select: { startsAt: true } },
      tour: { select: { slug: true, durationMinutes: true } },
      review: { select: { id: true } },
    },
  });
  const allowed =
    booking && ((key && key === booking.accessToken) || (session?.user?.id && session.user.id === booking.userId));
  // Same answer for "no such booking" and "wrong key", so references can't be probed.
  if (!booking || !allowed) return { ok: false, message: "We couldn't find this booking." };

  if (
    !canReview({
      status: booking.status,
      startsAt: booking.availability.startsAt,
      durationMinutes: booking.tour.durationMinutes,
      hasReview: !!booking.review,
    })
  ) {
    return {
      ok: false,
      message: booking.review ? "You've already reviewed this tour. Thank you!" : "You can review this tour once it has finished.",
    };
  }

  try {
    await db.$transaction(async (tx) => {
      await tx.review.create({
        data: {
          bookingId: booking.id,
          tourId: booking.tourId,
          userId: booking.userId ?? session?.user?.id ?? null,
          authorName: publicFirstName(booking.leadName),
          country: booking.leadCountry,
          rating,
          title: title || null,
          body,
        },
      });
      // The tour went ahead and has been reviewed: it's complete.
      await tx.booking.updateMany({ where: { id: booking.id, status: "CONFIRMED" }, data: { status: "COMPLETED" } });
      await recalcTourRating(booking.tourId, tx);
    });
  } catch (e) {
    // Double-click or two tabs: the unique bookingId already holds a review.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: true };
    throw e;
  }

  updateTag(`tour:${booking.tour.slug}`);
  updateTag("tours");
  return { ok: true };
}

const linkSchema = z.object({ reference: z.string().trim().toUpperCase().min(4).max(20), key: z.string().min(1).max(200) });

/**
 * "Get my dashboard": emails a sign-in link to the address this booking was made with.
 * Opening it proves the email, signs them in, and links all their guest bookings.
 */
export async function emailDashboardLink(formData: FormData) {
  const parsed = linkSchema.safeParse({ reference: formData.get("reference"), key: formData.get("key") });
  if (!parsed.success) return;
  const booking = await db.booking.findUnique({
    where: { reference: parsed.data.reference },
    select: { accessToken: true, leadEmail: true },
  });
  // Only someone holding this booking's private link can trigger the email, and it only goes to the booking's own address.
  if (!booking || booking.accessToken !== parsed.data.key) return;
  await signIn("resend", { email: booking.leadEmail, redirectTo: "/account" });
}
