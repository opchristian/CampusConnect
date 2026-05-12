"use server";

import { revalidatePath } from "next/cache";
import { getSupabaseServer } from "@/lib/supabase/server";

const TABLE = "notifications";

async function requireRecipientProfileId(): Promise<
  { ok: true; profileId: string } | { ok: false; error: string }
> {
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const profileId = user?.id?.trim();
  if (!profileId) {
    return { ok: false, error: "Sign in required." };
  }
  return { ok: true, profileId };
}

export type MarkNotificationReadResult =
  | { ok: true }
  | { ok: false; error: string };

export async function markNotificationRead(
  notificationId: string,
): Promise<MarkNotificationReadResult> {
  const id = notificationId.trim();
  if (!id) {
    return { ok: false, error: "Missing notification." };
  }

  const auth = await requireRecipientProfileId();
  if (!auth.ok) return auth;

  const supabase = await getSupabaseServer();
  const { data, error } = await supabase
    .from(TABLE)
    .update({ is_read: true })
    .eq("id", id)
    .eq("recipient_profile_id", auth.profileId)
    .select("id");

  if (error) {
    console.error("[markNotificationRead]", error.message);
    return { ok: false, error: error.message || "Could not update." };
  }

  const n = Array.isArray(data) ? data.length : data ? 1 : 0;
  if (!n) {
    return { ok: false, error: "Notification not found or access denied." };
  }

  revalidatePath("/");
  return { ok: true };
}

export async function markAllNotificationsRead(): Promise<MarkNotificationReadResult> {
  const auth = await requireRecipientProfileId();
  if (!auth.ok) return auth;

  const supabase = await getSupabaseServer();
  const { error } = await supabase
    .from(TABLE)
    .update({ is_read: true })
    .eq("recipient_profile_id", auth.profileId)
    .eq("is_read", false);

  if (error) {
    console.error("[markAllNotificationsRead]", error.message);
    return { ok: false, error: error.message || "Could not update." };
  }

  revalidatePath("/");
  return { ok: true };
}
