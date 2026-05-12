import type { SupabaseClient } from "@supabase/supabase-js";
import type { NotificationType } from "@/lib/notifications/types";

const TABLE = "notifications";

export async function insertEssentialsParticipantNotification(
  supabase: SupabaseClient,
  params: {
    recipientProfileId: string;
    actorProfileId: string;
    essentialsRequestId: string;
    type: NotificationType;
    title: string;
    body: string;
  },
): Promise<{ ok: true } | { ok: false; error: string }> {
  /** Same pattern as booking notifications: omit `.select()` after insert (recipient-only RLS). */
  const { error } = await supabase.from(TABLE).insert({
    recipient_profile_id: params.recipientProfileId.trim(),
    actor_profile_id: params.actorProfileId.trim(),
    booking_request_id: null,
    essentials_request_id: params.essentialsRequestId.trim(),
    type: params.type,
    title: params.title,
    body: params.body,
    is_read: false,
  });

  if (error) {
    console.error("[insertEssentialsParticipantNotification]", error.message, error.code);
    return { ok: false, error: error.message || "Could not notify user." };
  }

  return { ok: true };
}
