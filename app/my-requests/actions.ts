"use server";

import { revalidatePath } from "next/cache";
import { fetchBookingRequestsForRequesterEmail } from "@/lib/my-requests/fetch-booking-requests-by-email";
import { insertBookingParticipantNotification } from "@/lib/notifications/insert-booking-notification";
import { getSupabaseServer } from "@/lib/supabase/server";

/** Legacy email lookup used by `MyRequestsClient` (optional UI); signed-in `/my-requests` uses profile id. */
export async function searchMyBookingRequestsByEmail(email: string) {
  return fetchBookingRequestsForRequesterEmail(email);
}

export type ConfirmBookingCompletionResult =
  | { ok: true }
  | { ok: false; error: string };

async function requireSignedInProfileId(): Promise<
  | { ok: true; profileId: string }
  | { ok: false; error: string }
> {
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const profileId = user?.id?.trim();
  if (!profileId) {
    return { ok: false, error: "Please sign in to manage your requests." };
  }
  return { ok: true, profileId };
}

/**
 * Final step of two-sided completion: student confirms after provider set `completion_requested`.
 * Only updates rows where `requester_profile_id` matches the signed-in user (RLS-aligned).
 */
export async function confirmBookingCompletedByStudent(
  bookingRequestId: string,
): Promise<ConfirmBookingCompletionResult> {
  const id = bookingRequestId.trim();
  if (!id) {
    return { ok: false, error: "Missing request id." };
  }

  const auth = await requireSignedInProfileId();
  if (!auth.ok) return auth;

  const supabase = await getSupabaseServer();
  const { data, error } = await supabase
    .from("booking_requests")
    .update({ status: "completed" })
    .eq("id", id)
    .eq("requester_profile_id", auth.profileId)
    .eq("status", "completion_requested")
    .select("id, provider_profile_id");

  if (error) {
    console.error("[confirmBookingCompletedByStudent]", error.message);
    return {
      ok: false,
      error: error.message || "Could not confirm completion.",
    };
  }

  const updated = Array.isArray(data) ? data.length : data ? 1 : 0;
  if (!updated) {
    return {
      ok: false,
      error:
        "No request was updated. The provider may not have marked completion yet, or this request may not belong to your account (check RLS).",
    };
  }

  const updatedRow = (Array.isArray(data) ? data[0] : data) as {
    provider_profile_id?: unknown;
  } | null;
  const providerId = String(updatedRow?.provider_profile_id ?? "").trim();
  if (providerId) {
    await insertBookingParticipantNotification(supabase, {
      recipientProfileId: providerId,
      actorProfileId: auth.profileId,
      bookingRequestId: id,
      type: "booking_completed",
      title: "Booking completed",
      body: "The student confirmed this booking is complete.",
    });
  }

  revalidatePath("/my-requests");
  revalidatePath("/my-services");
  return { ok: true };
}
