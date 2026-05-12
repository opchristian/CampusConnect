import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { StudentBookingRequestView } from "@/lib/my-requests/types";

const REVIEWS = "reviews";

/**
 * Marks `hasExistingReview` for completed bookings that already have a row in `reviews`
 * (`booking_request_id` unique per booking).
 */
export async function attachExistingReviewFlags(
  supabase: SupabaseClient,
  requests: StudentBookingRequestView[],
): Promise<StudentBookingRequestView[]> {
  const completedIds = [
    ...new Set(
      requests
        .filter((r) => {
          const st = r.status.trim().toLowerCase();
          return st === "completed" && r.id.length > 0 && r.id !== "—";
        })
        .map((r) => r.id),
    ),
  ];

  if (completedIds.length === 0) {
    return requests;
  }

  const { data, error } = await supabase
    .from(REVIEWS)
    .select("booking_request_id")
    .in("booking_request_id", completedIds);

  if (error) {
    console.error("[attachExistingReviewFlags]", error.message);
    return requests;
  }

  const reviewed = new Set<string>();
  for (const row of data ?? []) {
    const raw = (row as { booking_request_id?: unknown }).booking_request_id;
    const id = raw == null ? "" : String(raw).trim();
    if (id) reviewed.add(id);
  }

  return requests.map((r) =>
    reviewed.has(r.id) ? { ...r, hasExistingReview: true } : r,
  );
}
