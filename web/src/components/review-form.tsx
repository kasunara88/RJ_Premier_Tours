"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Star } from "lucide-react";
import { submitReview } from "@/app/(site)/bookings/[reference]/actions";

const LABELS = ["", "Disappointing", "Could be better", "Good", "Great", "Amazing!"];

/** Star rating + a few words, shown on a finished booking. */
export function ReviewForm({
  reference,
  accessKey,
  firstName,
  tourTitle,
}: {
  reference: string;
  accessKey?: string;
  firstName: string;
  tourTitle: string;
}) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState<Partial<Record<"rating" | "body" | "title", string>>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const id = useId();
  const router = useRouter();
  const shown = hover || rating;

  function submit(form: HTMLFormElement) {
    const website = (form.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";
    setMessage(null);
    startTransition(async () => {
      const res = await submitReview({ reference, key: accessKey, rating, title, body, website });
      // On success the server re-renders the page, which swaps this form for "Your review".
      if (res.ok) router.refresh();
      else {
        setErrors(res.errors ?? {});
        setMessage(res.message ?? null);
      }
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget);
      }}
      noValidate
    >
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-700">How was it?</p>
      <h2 className="mt-1 text-2xl font-bold text-brand-900">Rate your tour, {firstName}</h2>
      <p className="mt-1 text-ink/65">{tourTitle}</p>

      <fieldset className="mt-5" aria-describedby={errors.rating ? `${id}-rating-error` : undefined}>
        <legend className="sr-only">Your rating, out of 5 stars</legend>
        <div className="flex items-center gap-3">
          <div className="flex" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="cursor-pointer p-1" onMouseEnter={() => setHover(n)}>
                <input
                  type="radio"
                  name="rating"
                  value={n}
                  checked={rating === n}
                  onChange={() => {
                    setRating(n);
                    setErrors((e) => ({ ...e, rating: undefined }));
                  }}
                  className="peer sr-only"
                />
                <span className="sr-only">{n} star{n > 1 && "s"}</span>
                <Star
                  aria-hidden
                  className={`size-9 rounded transition duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-500 sm:size-10 ${
                    n <= shown ? "scale-110 fill-gold-500 text-gold-500" : "text-ink/20 hover:text-gold-300"
                  } ${n === rating ? "motion-safe:animate-[pop_0.35s_both]" : ""}`}
                />
              </label>
            ))}
          </div>
          <span aria-live="polite" className="min-w-28 font-semibold text-gold-700">
            {LABELS[shown]}
          </span>
        </div>
        {errors.rating && (
          <p id={`${id}-rating-error`} className="mt-1 text-sm text-coral-600">
            {errors.rating}
          </p>
        )}
      </fieldset>

      <label className="mt-5 block">
        <span className="text-sm font-semibold text-ink">
          Title <span className="font-normal text-ink/45">(optional)</span>
        </span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={80}
          placeholder="Sum it up in a few words"
          className="mt-1.5 w-full rounded-xl bg-sand-50 px-4 py-3 outline-none ring-1 ring-ink/10 transition focus:bg-white focus:ring-2 focus:ring-brand-500"
        />
      </label>

      <label className="mt-4 block">
        <span className="text-sm font-semibold text-ink">Your review</span>
        <textarea
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setErrors((er) => ({ ...er, body: undefined }));
          }}
          rows={5}
          maxLength={1500}
          aria-invalid={!!errors.body}
          aria-describedby={`${id}-body-help`}
          placeholder="What did you enjoy? How was your guide? Any tips for other travellers?"
          className="mt-1.5 w-full resize-y rounded-xl bg-sand-50 px-4 py-3 outline-none ring-1 ring-ink/10 transition focus:bg-white focus:ring-2 focus:ring-brand-500 aria-invalid:ring-coral-500"
        />
        <span id={`${id}-body-help`} className="mt-1 flex justify-between text-sm">
          <span className="text-coral-600">{errors.body}</span>
          <span className={body.trim().length < 20 ? "text-ink/45" : "text-palm-600"}>{body.trim().length} / 20+</span>
        </span>
      </label>

      {/* Honeypot: hidden from people, tempting for bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      {message && <p role="alert" className="mt-4 rounded-xl bg-coral-500/10 px-4 py-3 text-sm text-ink">{message}</p>}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink/50">Shown publicly with your first name only.</p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-full bg-coral-500 px-7 py-3 font-semibold text-white transition hover:bg-coral-600 disabled:opacity-70"
        >
          {pending && <Loader2 className="size-4 animate-spin" />} {pending ? "Sending…" : "Post my review"}
        </button>
      </div>
    </form>
  );
}
