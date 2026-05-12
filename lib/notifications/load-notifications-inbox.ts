import type { SupabaseClient } from "@supabase/supabase-js";
import type { HeaderNotificationItem } from "@/lib/notifications/types";
import {
  resolveEssentialsNotificationHref,
  resolveNotificationHref,
} from "@/lib/notifications/resolve-notification-href";

const TABLE = "notifications";

/** Inbox routing for Essentials peers (current + legacy notification types). */
const ESSENTIAL_NOTIFICATION_TYPES = new Set([
  "essential_request",
  "essentials_request_received",
  "essentials_request_accepted",
  "essentials_request_declined",
]);

function trimStr(v: unknown): string {
  if (v == null) return "";
  return String(v).trim();
}

type NotificationRowRaw = {
  id?: unknown;
  recipient_profile_id?: unknown;
  type?: unknown;
  title?: unknown;
  body?: unknown;
  is_read?: unknown;
  created_at?: unknown;
  booking_request_id?: unknown;
  essentials_request_id?: unknown;
  booking_requests?:
    | { requester_profile_id?: unknown }
    | { requester_profile_id?: unknown }[]
    | null;
};

export type NotificationsHeaderState = {
  items: HeaderNotificationItem[];
  unreadCount: number;
};

/**
 * Loads recent inbox rows for `recipientProfileId` (RLS + explicit filter).
 * Safe to call from browser or server Supabase clients.
 */
export async function loadNotificationsInbox(
  supabase: SupabaseClient,
  recipientProfileId: string,
): Promise<NotificationsHeaderState> {
  const profileId = recipientProfileId.trim();
  if (!profileId) return { items: [], unreadCount: 0 };

  const baseQuery = () =>
    supabase
      .from(TABLE)
      .select(
        "id, recipient_profile_id, type, title, body, is_read, created_at, booking_request_id, essentials_request_id, booking_requests(requester_profile_id)",
      )
      .eq("recipient_profile_id", profileId)
      .order("is_read", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(20);

  const [initialList, countRes] = await Promise.all([
    baseQuery(),
    supabase
      .from(TABLE)
      .select("id", { count: "exact", head: true })
      .eq("recipient_profile_id", profileId)
      .eq("is_read", false),
  ]);

  let listRes: {
    data: NotificationRowRaw[] | null;
    error: { message?: string } | null;
  } = {
    data:
      Array.isArray(initialList.data)
        ? (initialList.data as NotificationRowRaw[])
        : null,
    error: initialList.error,
  };

  if (
    listRes.error &&
    /essentials_request_id|schema cache|PGRST/i.test(listRes.error.message ?? "")
  ) {
    const legacy = await supabase
      .from(TABLE)
      .select(
        "id, recipient_profile_id, type, title, body, is_read, created_at, booking_request_id, booking_requests(requester_profile_id)",
      )
      .eq("recipient_profile_id", profileId)
      .order("is_read", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(20);
    listRes = {
      data: Array.isArray(legacy.data) ? (legacy.data as NotificationRowRaw[]) : null,
      error: legacy.error,
    };
  }

  if (listRes.error) {
    console.error("[loadNotificationsInbox] list", listRes.error.message);
    return { items: [], unreadCount: 0 };
  }

  const unreadCount =
    typeof countRes.count === "number" ? countRes.count : 0;
  if (countRes.error) {
    console.error("[loadNotificationsInbox] count", countRes.error.message);
  }

  const rows = listRes.data ?? [];

  const items: HeaderNotificationItem[] = [];
  for (const row of rows) {
    const id = trimStr(row.id);
    const type = trimStr(row.type);
    const title = trimStr(row.title);
    const body = trimStr(row.body);
    const createdAtRaw = trimStr(row.created_at);
    if (!id || !type || !title || !body) continue;

    const isRead = Boolean(row.is_read);

    const bookingNested = row.booking_requests;
    const bookingObj = Array.isArray(bookingNested)
      ? bookingNested[0]
      : bookingNested;
    const requesterProfileId = trimStr(bookingObj?.requester_profile_id);
    const bookingRequestId = trimStr(row.booking_request_id);
    const essentialsRequestId = trimStr(row.essentials_request_id);

    /** Service-booking-backed notifications carry a booking_requests row embed. */
    if (bookingRequestId && requesterProfileId) {
      items.push({
        id,
        type,
        title,
        body,
        isRead,
        createdAt: createdAtRaw || new Date().toISOString(),
        href: resolveNotificationHref({
          recipientProfileId: profileId,
          bookingRequesterProfileId: requesterProfileId,
          bookingRequestId,
          type,
        }),
      });
      continue;
    }

    /** Essentials (`essential_request` or legacy subtype; row may predate FK column). */
    if (
      essentialsRequestId ||
      ESSENTIAL_NOTIFICATION_TYPES.has(type)
    ) {
      const href = essentialsRequestId
        ? resolveEssentialsNotificationHref(essentialsRequestId)
        : "/essentials/requests";

      items.push({
        id,
        type,
        title,
        body,
        isRead,
        createdAt: createdAtRaw || new Date().toISOString(),
        href,
      });
      continue;
    }
  }

  return { items, unreadCount: countRes.error ? 0 : unreadCount };
}
