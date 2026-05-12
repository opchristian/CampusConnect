import "server-only";

import type { BookingMessageView } from "@/lib/booking-messages/types";
import { formatStableDateTime } from "@/lib/datetime/format-stable-date-time";
import { getSupabaseServer } from "@/lib/supabase/server";

const TABLE = "booking_messages";

function trimStr(v: unknown): string {
  if (v == null) return "";
  return String(v).trim();
}

function formatCreatedAt(isoOrUnknown: unknown): { iso: string; display: string } {
  const raw = trimStr(isoOrUnknown);
  if (!raw) return { iso: "", display: "—" };
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return { iso: raw, display: raw };
  return {
    iso: d.toISOString(),
    display: formatStableDateTime(d.toISOString()) || "—",
  };
}

/**
 * Loads chat messages for many bookings in one query (My Requests / My Services cards).
 * Selects `message` only — not nullable legacy `body`.
 */
export async function fetchBookingMessagesByBookingIds(
  bookingIds: string[],
): Promise<Map<string, BookingMessageView[]>> {
  const map = new Map<string, BookingMessageView[]>();
  const ids = [...new Set(bookingIds.map((id) => id.trim()).filter(Boolean))];
  if (ids.length === 0) return map;

  const supabase = await getSupabaseServer();
  const { data, error } = await supabase
    .from(TABLE)
    .select(
      "id, booking_request_id, sender_profile_id, sender_name, message, created_at",
    )
    .in("booking_request_id", ids)
    .order("created_at", { ascending: true });

  if (error) {
    if (/relation|does not exist|404/i.test(error.message)) {
      return map;
    }
    console.error("[fetchBookingMessagesByBookingIds]", error.message);
    return map;
  }

  for (const row of (data ?? []) as Record<string, unknown>[]) {
    const bookingId = trimStr(row["booking_request_id"]);
    if (!bookingId) continue;
    const { iso, display } = formatCreatedAt(row["created_at"]);
    const msg: BookingMessageView = {
      id: trimStr(row["id"]) || "—",
      senderProfileId: trimStr(row["sender_profile_id"]),
      senderName: trimStr(row["sender_name"]) || "Peer",
      message: trimStr(row["message"]) || "—",
      createdAtIso: iso,
      createdAtDisplay: display,
    };
    const list = map.get(bookingId) ?? [];
    list.push(msg);
    map.set(bookingId, list);
  }

  return map;
}
