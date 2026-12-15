import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Eye, EyeOff, MessageSquareQuote, Star } from "lucide-react";
import { Badge, EmptyState, PageHeader, PanelSkeleton } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { formatDay } from "@/lib/format";
import { setReviewPublishedAction } from "./actions";

export const metadata: Metadata = { title: "Reviews · Admin" };

export default function AdminReviewsPage() {
  return (
    <>
      <PageHeader
        title="Reviews"
        description="Every review comes from a real booking. Hide one only if it's abusive, shares private details or isn't about the tour: hiding honest criticism costs more trust than it saves."
      />
      <Suspense fallback={<PanelSkeleton />}>
        <ReviewList />
      </Suspense>
    </>
  );
}

async function ReviewList() {
  // Check here, next to the data: layouts render in parallel with pages.
  await requireRole("ADMIN", "/admin/reviews");
  await connection();

  const reviews = await db.review.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      tour: { select: { title: true, slug: true } },
      booking: { select: { reference: true, leadName: true } },
    },
  });

  if (reviews.length === 0) {
    return (
      <EmptyState icon={MessageSquareQuote} title="No reviews yet" text={<>
        Use &ldquo;Ask for review&rdquo; on finished bookings in{" "}
        <Link href="/admin/bookings?status=CONFIRMED" className="font-semibold text-brand-700 hover:underline">Bookings</Link>.
      </>} />
    );
  }

  return (
    <ul className="mt-6 grid gap-4 lg:grid-cols-2">
      {reviews.map((r) => (
        <li key={r.id} className={`rounded-2xl bg-white p-5 shadow-sm ring-1 transition hover:shadow-md ${r.published ? "ring-ink/5" : "opacity-70 ring-2 ring-coral-500/30"}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="flex gap-0.5" role="img" aria-label={`${r.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} aria-hidden className={`size-4 ${n <= r.rating ? "fill-gold-500 text-gold-500" : "text-brand-100"}`} />
                ))}
              </span>
              <Link href={`/tours/${r.tour.slug}#reviews`} className="mt-1 block font-semibold text-brand-700 hover:underline">
                {r.tour.title}
              </Link>
              <p className="text-sm text-ink/55">
                {r.booking.leadName} (shown as {r.authorName}) · {r.booking.reference} · {formatDay(r.createdAt, "Asia/Colombo")}
              </p>
            </div>
            <form action={setReviewPublishedAction}>
              <input type="hidden" name="id" value={r.id} />
              <input type="hidden" name="published" value={r.published ? "false" : "true"} />
              <button
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ring-1 ${
                  r.published ? "text-coral-600 ring-coral-500/40 hover:bg-coral-500/10" : "bg-palm-600 text-white ring-palm-600 hover:opacity-90"
                }`}
              >
                {r.published ? <><EyeOff className="size-4" /> Hide</> : <><Eye className="size-4" /> Show again</>}
              </button>
            </form>
          </div>
          {r.title && <p className="mt-3 font-semibold">{r.title}</p>}
          <p className="mt-1 whitespace-pre-line text-ink/80">{r.body}</p>
          {!r.published && <p className="mt-3"><Badge tone="coral"><EyeOff className="size-3" /> Hidden from the tour page</Badge></p>}
        </li>
      ))}
    </ul>
  );
}
