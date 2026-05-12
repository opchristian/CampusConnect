import "server-only";

import { getSupabaseServer } from "@/lib/supabase/server";
import {
  loadNotificationsInbox,
  type NotificationsHeaderState,
} from "@/lib/notifications/load-notifications-inbox";

export type { NotificationsHeaderState };

/**
 * Loads recent inbox rows for the signed-in user (server component / header).
 * Fails soft if the table or policies are not deployed yet.
 */
export async function fetchNotificationsForHeader(
  recipientProfileId: string,
): Promise<NotificationsHeaderState> {
  const supabase = await getSupabaseServer();
  return loadNotificationsInbox(supabase, recipientProfileId);
}
