import type { SupabaseClient } from "@supabase/supabase-js";
import type { NotificationType } from "@/lib/notifications/types";

const TABLE = "notifications";

function formatSupabaseInsertError(
  error: { message?: string; code?: string; details?: string; hint?: string } | null,
): string {
  if (!error) return "Insert failed";
  const parts = [error.message || "Insert failed"];
  if (error.code) parts.push(`code=${error.code}`);
  if (error.details) parts.push(`details=${error.details}`);
  if (error.hint) parts.push(`hint=${error.hint}`);
  return parts.join(" | ");
}

export async function insertBookingParticipantNotification(
  supabase: SupabaseClient,
  params: {
    recipientProfileId: string;
    actorProfileId: string;
    bookingRequestId: string;
    type: NotificationType;
    title: string;
    body: string;
  },
): Promise<{ ok: true } | { ok: false; error: string }> {
  /**
   * Do not chain `.select()` here: RLS typically allows SELECT only for
   * `recipient_profile_id = auth.uid()`, while the inserter is `actor_profile_id` (the sender).
   * Returning the row would fail or yield zero rows even when INSERT succeeded.
   */
  const { error } = await supabase.from(TABLE).insert({
    recipient_profile_id: params.recipientProfileId.trim(),
    actor_profile_id: params.actorProfileId.trim(),
    booking_request_id: params.bookingRequestId.trim(),
    type: params.type,
    title: params.title,
    body: params.body,
    is_read: false,
  });

  if (error) {
    const summary = formatSupabaseInsertError(error);
    console.error("[insertBookingParticipantNotification]", summary, {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    });
    return { ok: false, error: summary };
  }

  return { ok: true };
}
