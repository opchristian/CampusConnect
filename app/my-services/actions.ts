"use server";

import { revalidatePath } from "next/cache";
import { insertBookingParticipantNotification } from "@/lib/notifications/insert-booking-notification";
import { getSupabaseServer } from "@/lib/supabase/server";

export type SetMyServiceActiveResult =
  | { ok: true }
  | { ok: false; error: string };

export type SetBookingRequestStatusResult =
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
    return { ok: false, error: "Please sign in to manage your services." };
  }
  return { ok: true, profileId };
}

/**
 * Two-sided completion (provider → student):
 * - From `accepted`, the provider may set `completion_requested` (“Mark completed” from their side).
 * - Only the student (`requester_profile_id`) may move `completion_requested` → `completed`.
 * Provider updates always filter by `provider_profile_id` = signed-in user id (RLS-aligned).
 */
export async function requestBookingCompletionFromProvider(
  bookingRequestId: string,
): Promise<SetBookingRequestStatusResult> {
  const id = bookingRequestId.trim();
  if (!id) {
    return { ok: false, error: "Missing request id." };
  }

  const auth = await requireSignedInProfileId();
  if (!auth.ok) return auth;

  const supabase = await getSupabaseServer();
  const { data, error } = await supabase
    .from("booking_requests")
    .update({ status: "completion_requested" })
    .eq("id", id)
    .eq("provider_profile_id", auth.profileId)
    .eq("status", "accepted")
    .select("id, requester_profile_id");

  if (error) {
    console.error("[requestBookingCompletionFromProvider]", error.message);
    return {
      ok: false,
      error: error.message || "Could not mark completion.",
    };
  }

  const updated = Array.isArray(data) ? data.length : data ? 1 : 0;
  if (!updated) {
    return {
      ok: false,
      error:
        "No request was updated. It must still be accepted and belong to you as provider (check RLS).",
    };
  }

  const updatedRow = (Array.isArray(data) ? data[0] : data) as {
    requester_profile_id?: unknown;
  } | null;
  const requesterId = String(updatedRow?.requester_profile_id ?? "").trim();
  if (requesterId) {
    await insertBookingParticipantNotification(supabase, {
      recipientProfileId: requesterId,
      actorProfileId: auth.profileId,
      bookingRequestId: id,
      type: "completion_requested",
      title: "Confirm completion",
      body: "Your provider marked this booking complete. Please confirm in My Requests.",
    });
  }

  revalidatePath("/my-services");
  revalidatePath("/my-requests");
  return { ok: true };
}

/**
 * Booking request lifecycle (provider decision). Rows start as `pending`; the provider may set
 * `accepted` or `declined`. Updates only apply when `provider_profile_id` matches the signed-in user.
 */
export async function setBookingRequestStatus(
  bookingRequestId: string,
  nextStatus: "accepted" | "declined",
): Promise<SetBookingRequestStatusResult> {
  const id = bookingRequestId.trim();
  if (!id) {
    return { ok: false, error: "Missing request id." };
  }

  const auth = await requireSignedInProfileId();
  if (!auth.ok) return auth;

  const supabase = await getSupabaseServer();
  const { data, error } = await supabase
    .from("booking_requests")
    .update({ status: nextStatus })
    .eq("id", id)
    .eq("provider_profile_id", auth.profileId)
    .eq("status", "pending")
    .select("id, requester_profile_id");

  if (error) {
    console.error("[setBookingRequestStatus]", error.message);
    return {
      ok: false,
      error: error.message || "Could not update request status.",
    };
  }

  const updated = Array.isArray(data) ? data.length : data ? 1 : 0;
  if (!updated) {
    return {
      ok: false,
      error:
        "No request was updated. It may no longer be pending or you may not have access (check RLS).",
    };
  }

  const updatedRow = (Array.isArray(data) ? data[0] : data) as {
    requester_profile_id?: unknown;
  } | null;
  const requesterId = String(updatedRow?.requester_profile_id ?? "").trim();
  if (requesterId) {
    await insertBookingParticipantNotification(supabase, {
      recipientProfileId: requesterId,
      actorProfileId: auth.profileId,
      bookingRequestId: id,
      type: nextStatus === "accepted" ? "booking_accepted" : "booking_declined",
      title: nextStatus === "accepted" ? "Booking accepted" : "Booking declined",
      body:
        nextStatus === "accepted"
          ? "Your provider accepted your booking request."
          : "Your provider declined your booking request.",
    });
  }

  revalidatePath("/my-services");
  revalidatePath("/my-requests");
  return { ok: true };
}

/**
 * Turn a listing on/off for the marketplace. Only updates rows where `profile_id` matches the signed-in user.
 */
export async function setMyServiceListingActive(
  listingId: string,
  nextIsActive: boolean,
): Promise<SetMyServiceActiveResult> {
  const id = listingId.trim();
  if (!id) {
    return { ok: false, error: "Missing listing id." };
  }

  const auth = await requireSignedInProfileId();
  if (!auth.ok) return auth;

  const supabase = await getSupabaseServer();
  const { data, error } = await supabase
    .from("service_listings")
    .update({ is_active: nextIsActive })
    .eq("id", id)
    .eq("profile_id", auth.profileId)
    .select("id");

  if (error) {
    console.error("[setMyServiceListingActive]", error.message);
    return {
      ok: false,
      error: error.message || "Could not update listing visibility.",
    };
  }

  const updated = Array.isArray(data) ? data.length : data ? 1 : 0;
  if (!updated) {
    return {
      ok: false,
      error:
        "No listing was updated. It may not exist or you may not have access (check RLS).",
    };
  }

  revalidatePath("/my-services");
  revalidatePath("/browse");
  return { ok: true };
}
