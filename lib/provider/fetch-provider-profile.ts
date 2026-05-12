import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizeServiceCategoryFromDb } from "@/lib/browse/service-listing-row";
import { getSupabaseServer } from "@/lib/supabase/server";
import type { ProviderProfile, ProviderPublicReview } from "./types";

const TABLE = "profiles";
const REVIEWS_TABLE = "reviews";

function coerceString(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value === "bigint") return String(value);
  return String(value);
}

function pick(
  row: Record<string, unknown>,
  keys: string[],
  fallback = "",
): string {
  for (const k of keys) {
    if (!(k in row)) continue;
    const s = coerceString(row[k]).trim();
    if (s) return s;
  }
  return fallback;
}

function toNumber(value: unknown, fallback: number): number {
  const n =
    typeof value === "string" ? Number.parseFloat(value) : Number(value ?? NaN);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Builds the `/provider/[providerId]` segment. Real `public.profiles` has no `slug` — use `id` (UUID).
 */
export function routeSegmentFromProfileRow(row: Record<string, unknown>): string {
  return pick(row, ["id"]).trim();
}

/** Display name from `profiles` — use columns that exist on `public.profiles` (see account / booking fetches). */
export function displayNameFromProfileRow(row: Record<string, unknown>): string {
  return pick(row, ["full_name"], "");
}

export function profileRowToProviderProfile(
  row: Record<string, unknown>,
): ProviderProfile {
  const displayName =
    displayNameFromProfileRow(row).trim() || "Student provider";
  const routeId = routeSegmentFromProfileRow(row);
  const pk = pick(row, ["id"]).trim();
  const category = normalizeServiceCategoryFromDb(
    pick(row, ["primary_category", "category", "focus_category"]),
  );

  const total_reviews = Math.max(
    0,
    Math.round(
      toNumber(
        row["total_reviews"] ??
          row["review_count"] ??
          row["reviews_count"] ??
          row["review_total"],
        0,
      ),
    ),
  );

  const avgRaw = toNumber(
    row["average_rating"] ?? row["rating"] ?? row["avg_rating"],
    NaN,
  );

  const average_rating =
    total_reviews > 0 && Number.isFinite(avgRaw)
      ? Math.min(5, Math.max(0, avgRaw))
      : null;

  return {
    id: routeId || pk,
    profilesId: pk,
    name: displayName,
    category,
    bio:
      pick(row, ["bio", "about", "description"], "").trim() ||
      "Peer on CampusConnect.",
    campusZone:
      pick(row, ["campus_zone", "location", "zone", "area"], "").trim() ||
      "On campus",
    average_rating,
    total_reviews,
  };
}

/**
 * Loads a profile for `/provider/[providerId]` using `profiles.id` (UUID).
 */
export async function fetchProviderProfileFromSupabase(
  routeSegment: string,
): Promise<ProviderProfile | null> {
  const id = routeSegment.trim();
  if (!id) return null;
  const supabase = await getSupabaseServer();

  const byId = await supabase.from(TABLE).select("*").eq("id", id).maybeSingle();
  if (!byId.error && byId.data) {
    return profileRowToProviderProfile(byId.data as Record<string, unknown>);
  }

  return null;
}

function applyProfileRow(
  listing: import("@/lib/browse/types").ServiceListing,
  profile: Record<string, unknown>,
) {
  const pk = pick(profile, ["id"]).trim();
  const displayName = displayNameFromProfileRow(profile).trim();

  const totalReviews = Math.max(
    0,
    Math.round(
      toNumber(
        profile["total_reviews"] ??
          profile["review_count"] ??
          profile["reviews_count"] ??
          profile["review_total"],
        0,
      ),
    ),
  );

  const avgRaw = toNumber(
    profile["average_rating"] ?? profile["rating"] ?? profile["avg_rating"],
    NaN,
  );

  const providerAverageRating =
    totalReviews > 0 && Number.isFinite(avgRaw)
      ? Math.min(5, Math.max(0, avgRaw))
      : null;

  let rating = listing.rating;
  let ratingLabel = listing.ratingLabel;
  if (providerAverageRating != null) {
    rating = providerAverageRating;
    ratingLabel = providerAverageRating.toFixed(1);
  }

  return {
    ...listing,
    provider: displayName || listing.provider,
    rating,
    ratingLabel,
    average_rating: providerAverageRating,
    total_reviews: totalReviews,
    providerProfileId:
      pk.trim().length > 0 ? pk : (listing.providerProfileId ?? null),
    providerRouteSegment:
      pk.trim().length > 0 ? pk : (listing.providerRouteSegment ?? null),
  };
}

function indexLookupForRow(
  lookup: Map<string, Record<string, unknown>>,
  row: Record<string, unknown>,
): void {
  const id = pick(row, ["id"]).trim();
  if (id) lookup.set(id, row);
}

function findProfileForRef(
  ref: string,
  lookup: Map<string, Record<string, unknown>>,
): Record<string, unknown> | undefined {
  return lookup.get(ref.trim());
}

/** Batch-load profiles for listing FKs (`service_listings.profile_id` → `profiles.id`). */
export async function hydrateListingsFromProfiles(
  supabase: SupabaseClient,
  listings: import("@/lib/browse/types").ServiceListing[],
): Promise<import("@/lib/browse/types").ServiceListing[]> {
  const fks = listings
    .map((l) => l.providerProfileId)
    .filter((x): x is string => typeof x === "string" && x.trim() !== "");
  if (fks.length === 0) return listings;

  const unique = [...new Set(fks)];
  const lookup = new Map<string, Record<string, unknown>>();

  const profileColumnsForHydrate =
    "id, full_name, bio, campus_zone, primary_category, rating, average_rating, total_reviews";

  function ingest(res: { error: unknown; data: unknown }): void {
    if (res.error) return;
    const data = res.data as unknown[] | null;
    if (!data?.length) return;
    for (const row of data) {
      indexLookupForRow(lookup, row as Record<string, unknown>);
    }
  }

  ingest(await supabase.from(TABLE).select(profileColumnsForHydrate).in("id", unique));

  return listings.map((listing) => {
    const ref = listing.providerProfileId?.trim();
    if (!ref) return listing;
    const row = findProfileForRef(ref, lookup);
    return row ? applyProfileRow(listing, row) : listing;
  });
}

function mapReviewRow(row: Record<string, unknown>): ProviderPublicReview | null {
  const id = coerceString(row["id"]).trim();
  if (!id) return null;
  const ratingRaw =
    typeof row["rating"] === "number" ? row["rating"] : Number(row["rating"]);
  const rating = Number.isFinite(ratingRaw)
    ? Math.min(5, Math.max(1, ratingRaw))
    : 1;
  const reviewer_name =
    coerceString(row["reviewer_name"]).trim() || "Student";
  const commentRaw = row["comment"];
  let comment: string | null = null;
  if (commentRaw != null && commentRaw !== "") {
    const t = String(commentRaw).trim();
    comment = t.length > 0 ? t : null;
  }
  const created_at = coerceString(row["created_at"]).trim();
  if (!created_at) return null;
  return { id, rating, reviewer_name, comment, created_at };
}

/**
 * Public written reviews for `/provider/[providerId]` and `/browse/[listingId]` (same `profiles.id`).
 * Selects only safe columns — never `reviewer_email`.
 */
export async function fetchPublicReviewsForProviderProfileId(
  providerProfileId: string,
): Promise<ProviderPublicReview[]> {
  const pid = providerProfileId.trim();
  if (!pid) return [];

  const supabase = await getSupabaseServer();
  const { data, error } = await supabase
    .from(REVIEWS_TABLE)
    .select("id, rating, reviewer_name, comment, created_at")
    .eq("provider_profile_id", pid)
    .order("created_at", { ascending: false });

  if (error || !Array.isArray(data)) {
    return [];
  }

  const out: ProviderPublicReview[] = [];
  for (const row of data) {
    const mapped = mapReviewRow(row as Record<string, unknown>);
    if (mapped) out.push(mapped);
  }
  return out;
}


