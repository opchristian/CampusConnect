"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { StudentBookingRequestView } from "@/lib/my-requests/types";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { fieldInputClassName } from "@/lib/ui/field-input-class";

type StudentBookingReviewSectionProps = {
  request: StudentBookingRequestView;
};

const ratingButtonBase =
  "inline-flex h-10 min-w-[2.5rem] shrink-0 items-center justify-center rounded-full px-3 text-sm font-semibold shadow-sm transition focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Reviews apply only after `booking_requests.status` is `completed` (student confirmed completion).
 * Inserts use the browser Supabase client so the JWT matches `reviewer_profile_id` under RLS.
 * One row per `booking_request_id`; duplicates surface as Postgres unique violations — treated as submitted.
 */
export function StudentBookingReviewSection({
  request,
}: StudentBookingReviewSectionProps) {
  const router = useRouter();
  const completed = request.status.trim().toLowerCase() === "completed";
  const idsReady =
    Boolean(request.id && request.id !== "—") &&
    Boolean(request.providerProfileId) &&
    Boolean(request.requesterProfileId);

  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);

  const submitted = request.hasExistingReview || justSubmitted;

  if (!completed) {
    return null;
  }

  if (!idsReady) {
    return (
      <div className="mt-4 border-t border-zinc-800 pt-4">
        <p className="text-xs leading-relaxed text-amber-200/90">
          Reviews aren&apos;t available for this row — booking data is incomplete.
        </p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="mt-4 border-t border-zinc-800 pt-4">
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/25 px-3 py-3">
          <p className="text-sm font-medium text-emerald-100">
            Thank you — your review was saved.
          </p>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">Review submitted.</p>
        </div>
      </div>
    );
  }

  async function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (rating < 1 || rating > 5) {
      setErrorMessage("Choose a rating from 1 to 5.");
      return;
    }

    setBusy(true);
    setErrorMessage(null);

    try {
      const supabase = getSupabaseBrowser();
      const commentTrimmed = comment.trim();
      const payload = {
        booking_request_id: request.id,
        provider_profile_id: request.providerProfileId,
        reviewer_profile_id: request.requesterProfileId,
        reviewer_name: request.requesterName,
        reviewer_email: request.requesterEmail,
        rating,
        comment: commentTrimmed.length > 0 ? commentTrimmed : null,
      };

      const { error } = await supabase.from("reviews").insert(payload);

      if (error) {
        if (error.code === "23505") {
          setJustSubmitted(true);
          router.refresh();
          return;
        }
        setErrorMessage(error.message || "Could not save your review. Try again.");
        return;
      }

      setJustSubmitted(true);
      router.refresh();
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 border-t border-zinc-800 pt-4">
      <h3 className="text-sm font-semibold text-white">Leave Review</h3>
      <p className="mt-1 text-xs leading-relaxed text-zinc-500">
        Rate this completed booking (optional comment). Only finished bookings can be reviewed.
      </p>

      <form className="mt-4 space-y-4" onSubmit={onSubmit} noValidate>
        <div>
          <p id="review-rating-label" className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Rating
          </p>
          <div
            className="mt-2 flex flex-wrap gap-2"
            role="group"
            aria-labelledby="review-rating-label"
          >
            {[1, 2, 3, 4, 5].map((value) => {
              const selected = rating === value;
              return (
                <button
                  key={value}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setRating(value);
                    setErrorMessage(null);
                  }}
                  className={
                    ratingButtonBase +
                    (selected
                      ? " bg-indigo-600 text-white ring-indigo-400/40 hover:bg-indigo-500 focus-visible:ring-indigo-400/50"
                      : " border border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 focus-visible:ring-zinc-500/50")
                  }
                  aria-pressed={selected}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="review-comment" className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Comment <span className="font-normal normal-case text-zinc-600">(optional)</span>
          </label>
          <textarea
            id="review-comment"
            name="comment"
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={busy}
            placeholder="Share quick feedback for other students…"
            className={"mt-2 " + fieldInputClassName}
          />
        </div>

        {errorMessage ? (
          <p role="alert" className="text-xs leading-relaxed text-red-600 dark:text-red-300">
            {errorMessage}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={busy || rating < 1}
          className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "Submitting…" : "Submit review"}
        </button>
      </form>
    </div>
  );
}
