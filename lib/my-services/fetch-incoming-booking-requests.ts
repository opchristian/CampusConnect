import "server-only";

import { formatStableDateTime } from "@/lib/datetime/format-stable-date-time";
import { getSupabaseServer } from "@/lib/supabase/server";

const BOOKINGS = "booking_requests";
const LISTINGS = "service_listings";

export type IncomingBookingRequestRow = {
  id: string;
  /** `booking_requests.requester_profile_id` — for chat notification recipient. */
  requesterProfileId: string;
  /** `booking_requests.provider_profile_id` — matches signed-in provider on this page. */
  providerProfileId: string;
  serviceListingId: string;
  serviceTitle: string;
  requesterName: string;
  requesterEmail: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
  status: string;
  /** ISO string for sorting / optional client formatting; UI uses `createdAtDisplay`. */
  createdAtIso: string;
  createdAtDisplay: string;
};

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
 * Incoming bookings for the signed-in provider (`provider_profile_id` = Supabase Auth user id).
 */
export async function fetchIncomingBookingRequests(
  providerProfileId: string,
): Promise<IncomingBookingRequestRow[]> {
  const profileId = providerProfileId.trim();
  if (!profileId) return [];

  const supabase = await getSupabaseServer();

  const { data, error } = await supabase
    .from(BOOKINGS)
    .select(
      "id, service_listing_id, requester_profile_id, provider_profile_id, requester_name, requester_email, preferred_date, preferred_time, message, status, created_at",
    )
    .eq("provider_profile_id", profileId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[fetchIncomingBookingRequests]", error.message);
    return [];
  }

  const rows = (data ?? []) as Record<string, unknown>[];
  if (rows.length === 0) return [];
  const listingIds = [
    ...new Set(
      rows
        .map((r) => trimStr(r["service_listing_id"]))
        .filter((id) => id.length > 0),
    ),
  ];

  const titleByListingId = new Map<string, string>();

  if (listingIds.length > 0) {
    const { data: listingRows, error: listingsErr } = await supabase
      .from(LISTINGS)
      .select("id, title")
      .in("id", listingIds);

    if (listingsErr) {
      console.error("[fetchIncomingBookingRequests] title lookup", listingsErr.message);
    }
    for (const lr of (listingRows ?? []) as Record<string, unknown>[]) {
      const lid = trimStr(lr["id"]);
      const title = trimStr(lr["title"]);
      if (lid && title) titleByListingId.set(lid, title);
    }
  }

  return rows.map((r): IncomingBookingRequestRow => {
    const serviceListingId = trimStr(r["service_listing_id"]);
    const title = serviceListingId ? titleByListingId.get(serviceListingId) : undefined;
    const { iso, display } = formatCreatedAt(r["created_at"]);
    return {
      id: trimStr(r["id"]) || "—",
      requesterProfileId: trimStr(r["requester_profile_id"]),
      providerProfileId: trimStr(r["provider_profile_id"]),
      serviceListingId,
      serviceTitle: title ?? "—",
      requesterName: trimStr(r["requester_name"]) || "—",
      requesterEmail: trimStr(r["requester_email"]) || "—",
      preferredDate: trimStr(r["preferred_date"]) || "—",
      preferredTime: trimStr(r["preferred_time"]) || "—",
      message: trimStr(r["message"]) || "—",
      status: trimStr(r["status"]) || "—",
      createdAtIso: iso,
      createdAtDisplay: display,
    };
  });
}
