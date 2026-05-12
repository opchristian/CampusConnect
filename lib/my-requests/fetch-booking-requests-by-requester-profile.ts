import "server-only";

import type { StudentBookingRequestView } from "@/lib/my-requests/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import { attachExistingReviewFlags } from "@/lib/my-requests/attach-existing-review-flags";
import { formatStableDateTime } from "@/lib/datetime/format-stable-date-time";
import { getSupabaseServer } from "@/lib/supabase/server";

const BOOKINGS = "booking_requests";
const LISTINGS = "service_listings";
const PROFILES = "profiles";

function trimStr(v: unknown): string {
  if (v == null) return "";
  return String(v).trim();
}

function formatCreatedAt(raw: unknown): string {
  const s = trimStr(raw);
  if (!s) return "—";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return formatStableDateTime(s) || "—";
}

async function mapBookingRowsToViews(
  supabase: SupabaseClient,
  rows: Record<string, unknown>[],
): Promise<StudentBookingRequestView[]> {
  if (rows.length === 0) return [];

  const listingIds = [
    ...new Set(
      rows
        .map((r) => trimStr(r["service_listing_id"]))
        .filter((id) => id.length > 0),
    ),
  ];

  const providerIds = [
    ...new Set(
      rows
        .map((r) => trimStr(r["provider_profile_id"]))
        .filter((id) => id.length > 0),
    ),
  ];

  const titleByListingId = new Map<string, string>();
  const providerByProfileId = new Map<string, string>();

  if (listingIds.length > 0) {
    const { data: listingRows, error: lsErr } = await supabase
      .from(LISTINGS)
      .select("id, title")
      .in("id", listingIds);

    if (lsErr) {
      console.error("[fetchBookingRequestsForRequesterProfileId] listings", lsErr.message);
    }

    for (const lr of (listingRows ?? []) as Record<string, unknown>[]) {
      const lid = trimStr(lr["id"]);
      const title = trimStr(lr["title"]);
      if (lid && title) titleByListingId.set(lid, title);
    }
  }

  if (providerIds.length > 0) {
    const { data: profileRows, error: pfErr } = await supabase
      .from(PROFILES)
      .select("id, full_name")
      .in("id", providerIds);

    if (pfErr) {
      console.error("[fetchBookingRequestsForRequesterProfileId] profiles", pfErr.message);
    }

    for (const pr of (profileRows ?? []) as Record<string, unknown>[]) {
      const pid = trimStr(pr["id"]);
      const name = trimStr(pr["full_name"]);
      if (pid && name) providerByProfileId.set(pid, name);
    }
  }

  return rows.map((r): StudentBookingRequestView => {
    const serviceListingId = trimStr(r["service_listing_id"]);
    const providerProfileId = trimStr(r["provider_profile_id"]);
    const serviceTitle =
      (serviceListingId && titleByListingId.get(serviceListingId)) ?? "—";
    const providerName =
      (providerProfileId && providerByProfileId.get(providerProfileId)) ?? "—";

    return {
      id: trimStr(r["id"]) || "—",
      providerProfileId,
      requesterProfileId: trimStr(r["requester_profile_id"]),
      serviceListingId,
      serviceTitle,
      providerName,
      requesterName: trimStr(r["requester_name"]) || "—",
      requesterEmail: trimStr(r["requester_email"]) || "—",
      preferredDate: trimStr(r["preferred_date"]) || "—",
      preferredTime: trimStr(r["preferred_time"]) || "—",
      message: trimStr(r["message"]) || "—",
      status: trimStr(r["status"]) || "—",
      createdAtDisplay: formatCreatedAt(r["created_at"]),
      hasExistingReview: false,
    };
  });
}

/**
 * My Requests (student): rows where `requester_profile_id` matches the signed-in user’s Auth /
 * `profiles.id`. `requester_email` remains on each row for notifications/contact UI.
 */
export async function fetchBookingRequestsForRequesterProfileId(
  requesterProfileId: string,
): Promise<
  | { ok: true; requests: StudentBookingRequestView[] }
  | { ok: false; error: string }
> {
  const pid = requesterProfileId.trim();
  if (!pid) {
    return { ok: false, error: "Missing profile id." };
  }

  const supabase = await getSupabaseServer();
  const { data: bookingRows, error: bookingsErr } = await supabase
    .from(BOOKINGS)
    .select(
      "id, service_listing_id, provider_profile_id, requester_profile_id, requester_name, requester_email, preferred_date, preferred_time, message, status, created_at",
    )
    .eq("requester_profile_id", pid)
    .order("created_at", { ascending: false });

  if (bookingsErr) {
    console.error("[fetchBookingRequestsForRequesterProfileId]", bookingsErr.message);
    return {
      ok: false,
      error:
        bookingsErr.message ||
        "Could not load your requests. Try again in a moment.",
    };
  }

  const rows = (bookingRows ?? []) as Record<string, unknown>[];
  const mapped = await mapBookingRowsToViews(supabase, rows);
  const requests = await attachExistingReviewFlags(supabase, mapped);
  return { ok: true, requests };
}
