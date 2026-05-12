import "server-only";

import { getSupabaseServer } from "@/lib/supabase/server";

const TABLE = "service_listings";

export type MyServicesListingRow = {
  id: string;
  title: string;
  category: string;
  price: string;
  summary: string;
  campus_zone: string | null;
  contact_preference: string | null;
  is_active: boolean | null;
};

function trimStr(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return String(v).trim();
}

function displayOrDash(v: unknown): string {
  const s = trimStr(v);
  return s || "—";
}

function optionalStr(v: unknown): string | null {
  const s = trimStr(v);
  return s || null;
}

function coerceBool(v: unknown): boolean | null {
  if (v == null) return null;
  if (typeof v === "boolean") return v;
  const s = trimStr(v).toLowerCase();
  if (s === "true" || s === "t" || s === "1") return true;
  if (s === "false" || s === "f" || s === "0") return false;
  return null;
}

function mapRow(row: Record<string, unknown>): MyServicesListingRow | null {
  const id = trimStr(row["id"]);
  if (!id) return null;
  return {
    id,
    title: displayOrDash(row["title"]),
    category: displayOrDash(row["category"]),
    price: displayOrDash(row["price"]),
    summary: displayOrDash(row["summary"]),
    campus_zone: optionalStr(row["campus_zone"]),
    contact_preference: optionalStr(row["contact_preference"]),
    is_active: coerceBool(row["is_active"]),
  };
}

/**
 * My Services dashboard: listings owned by the signed-in provider (`profile_id` = Supabase Auth user id).
 * Includes inactive rows. Caller passes `providerProfileId` from `getSupabaseAuthUser().id`.
 */
export async function fetchMyServicesListings(
  providerProfileId: string,
): Promise<MyServicesListingRow[]> {
  const profileId = providerProfileId.trim();
  if (!profileId) return [];

  const supabase = await getSupabaseServer();
  const ordered = await supabase
    .from(TABLE)
    .select(
      "id, title, category, price, summary, campus_zone, contact_preference, is_active",
    )
    .eq("profile_id", profileId)
    .order("id", { ascending: false });

  if (!ordered.error && ordered.data) {
    const rows = (ordered.data as Record<string, unknown>[])
      .map((r) => mapRow(r))
      .filter((r): r is MyServicesListingRow => r != null);
    return rows;
  }

  if (ordered.error) {
    console.error("[fetchMyServicesListings] order(id desc) failed:", ordered.error.message);
  }

  const fallback = await supabase
    .from(TABLE)
    .select(
      "id, title, category, price, summary, campus_zone, contact_preference, is_active",
    )
    .eq("profile_id", profileId);

  if (fallback.error) {
    console.error("[fetchMyServicesListings]", fallback.error.message);
    return [];
  }

  const rows = ((fallback.data ?? []) as Record<string, unknown>[])
    .map((r) => mapRow(r))
    .filter((r): r is MyServicesListingRow => r != null);
  return rows.sort((a, b) => b.id.localeCompare(a.id));
}
