import type { ProviderPublicReview } from "@/lib/provider/types";
import { formatStableDateTime } from "@/lib/datetime/format-stable-date-time";

type ProviderPublicReviewsProps = {
  reviews: ProviderPublicReview[];
  /** Top margin for the outer section (default matches provider profile spacing). */
  marginTopClass?: string;
};

function formatReviewTimestamp(iso: string): string {
  const t = formatStableDateTime(iso);
  return t || iso;
}

function formatReviewRatingStars(rating: number): string {
  const rounded = Math.round(rating * 10) / 10;
  const label = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(1);
  return `★ ${label}`;
}

/**
 * Read-only written reviews from `reviews` (after completed bookings).
 * Used on provider profile and service listing detail — not on Browse cards (those show rating summary only).
 * Never renders `reviewer_email`.
 */
export function ProviderPublicReviews({
  reviews,
  marginTopClass = "mt-4",
}: ProviderPublicReviewsProps) {
  return (
    <section
      className={`${marginTopClass} rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/50`}
      aria-labelledby="reviews-heading"
    >
      <h2
        id="reviews-heading"
        className="text-sm font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400"
      >
        Written reviews
      </h2>

      {reviews.length === 0 ? (
        <p className="mt-4 text-base text-zinc-600 dark:text-zinc-400">
          No written reviews yet.
        </p>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {reviews.map((rev) => (
            <li
              key={rev.id}
              className="rounded-xl border border-zinc-200/90 bg-zinc-50/80 p-4 dark:border-zinc-700/80 dark:bg-zinc-950/40"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 gap-y-1">
                <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                  {rev.reviewer_name}
                </p>
                <time
                  className="text-xs tabular-nums text-zinc-500 dark:text-zinc-500"
                  dateTime={rev.created_at}
                >
                  {formatReviewTimestamp(rev.created_at)}
                </time>
              </div>
              <p
                className="mt-2 text-sm font-medium tabular-nums text-amber-700 dark:text-amber-400"
                aria-label={`Rating ${rev.rating} out of 5`}
              >
                {formatReviewRatingStars(rev.rating)}
              </p>
              {rev.comment ? (
                <p className="mt-3 text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
                  {rev.comment}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
