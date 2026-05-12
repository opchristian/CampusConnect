import "server-only";

import { getSupabaseServer } from "@/lib/supabase/server";

const TABLE = "profiles";

/** Fields surfaced on `/account` (student/provider hub tied to Auth `profiles.id`). */
export type MyAccountProfileRow = {
  id: string;
  email: string;
  full_name: string;
  bio: string;
  campus_zone: string;
  /** `profiles.average_rating` — maintained by triggers; meaningful when total_reviews > 0. */
  average_rating: number | null;
  /** `profiles.total_reviews`. */
  total_reviews: number;
};

function trimStr(v: unknown): string {
  if (v == null) return "";
  return String(v).trim();
}

function numOrNull(v: unknown): number | null {
  if (v == null) return null;
  const n = typeof v === "number" ? v : Number.parseFloat(String(v));
  return Number.isFinite(n) ? n : null;
}

/**
 * Loads `public.profiles` for the signed-in user (`id` = Supabase Auth UID).
 * Used by the Account hub — not for public provider slug routes.
 */
export async function fetchMyAccountProfile(profileId: string): Promise<
  | { ok: true; profile: MyAccountProfileRow }
  | { ok: false; error: string }
> {
  const id = profileId.trim();
  if (!id) {
    return { ok: false, error: "Missing profile id." };
  }

  const supabase = await getSupabaseServer();
  const { data, error } = await supabase
    .from(TABLE)
    .select(
      "id, email, full_name, bio, campus_zone, average_rating, total_reviews, rating",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[fetchMyAccountProfile]", error.message);
    return {
      ok: false,
      error: error.message || "Could not load your profile.",
    };
  }

  if (!data) {
    return {
      ok: false,
      error:
        "No profile row found for your account. Try refreshing or signing in again.",
    };
  }

  const row = data as Record<string, unknown>;
  const total_reviews = Math.max(
    0,
    Math.floor(Number(row["total_reviews"]) || 0),
  );
  const avgCandidate = numOrNull(
    row["average_rating"] ?? row["rating"],
  );
  const average_rating =
    total_reviews > 0 && avgCandidate != null ? avgCandidate : null;

  const profile: MyAccountProfileRow = {
    id: trimStr(row["id"]) || id,
    email: trimStr(row["email"]) || "—",
    full_name: trimStr(row["full_name"]) || "—",
    bio: trimStr(row["bio"]) || "—",
    campus_zone: trimStr(row["campus_zone"]) || "—",
    average_rating,
    total_reviews,
  };

  return { ok: true, profile };
}
