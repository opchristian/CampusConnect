/**
 * UI line from stored `profiles.average_rating` + `profiles.total_reviews` (trigger-maintained).
 * Does not compute the average — only formats values for display (`average_rating` → one decimal).
 * Treats missing/null `total_reviews` like zero reviews (“No reviews yet”).
 */
export function formatProviderRatingSummary(
  average_rating: number | null | undefined,
  total_reviews: number | null | undefined,
): string {
  const total = Math.max(0, Math.floor(Number(total_reviews) || 0));
  if (total <= 0) {
    return "No reviews yet";
  }
  const raw =
    average_rating != null && Number.isFinite(Number(average_rating))
      ? Number(average_rating)
      : 0;
  const roundedTenth = Math.round(raw * 10) / 10;
  const label = roundedTenth.toFixed(1);
  const noun = total === 1 ? "review" : "reviews";
  return `★ ${label} · ${total} ${noun}`;
}
