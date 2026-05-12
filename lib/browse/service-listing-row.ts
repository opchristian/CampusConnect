import { ALL_SERVICE_CATEGORIES, type ServiceCategory } from "./categories";
import type { ServiceListing } from "./types";

/**
 * Expected `public.service_listings` shape (add columns in Supabase to match).
 * Visibility column: `is_active` (see `SERVICE_LISTING_IS_ACTIVE` in `service-listing-columns.ts`).
 * - id, title, category, rating, price, tag, availability, summary, is_active
 * - provider or provider_name (display name; other aliases are accepted in the mapper)
 * - about, campus_zone, peer_price_tag; FK: `profile_id` → `profiles.id` (optional)
 */
export type ServiceListingRow = {
  id: string;
  title: string;
  /** Display name; `provider_name` is also accepted from the API response. */
  provider?: string | null;
  provider_name?: string | null;
  category: string;
  rating: number | string;
  price: string;
  tag: string;
  availability: string;
  summary: string;
  about?: string | null;
  campus_zone?: string | null;
  peer_price_tag?: string | null;
  profile_id?: string | null;
  is_active?: boolean | null;
};

type LooseRow = ServiceListingRow | Record<string, unknown>;

/**
 * Coerce PostgREST values (string | number | null, etc.) to a display string.
 */
function coerceString(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value === "bigint") return String(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

/** Treat only clearly “off” Postgres/JSON booleans as inactive — don’t exclude null/undefined. */
function isExplicitInactive(v: unknown): boolean {
  if (v === false) return true;
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    return s === "false" || s === "f" || s === "0" || s === "no";
  }
  return false;
}

/** Public catalog: only clearly “on” values count as active (matches boolean `is_active`). */
function isExplicitlyActiveFlag(v: unknown): boolean {
  if (v === true) return true;
  if (v === 1) return true;
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    return s === "true" || s === "t" || s === "1" || s === "yes";
  }
  return false;
}

/**
 * Row is shown on public Browse / detail when it passes visibility rules. If `is_active` is
 * present on the row, the listing must be explicitly active (null/false stay off the public list).
 * Legacy `active` still excludes clearly “off” values when that column exists without `is_active`.
 */
export function isServiceListingRowPublished(
  row: Record<string, unknown>,
): boolean {
  if (Object.prototype.hasOwnProperty.call(row, "is_active")) {
    const v = row["is_active"];
    if (isExplicitInactive(v)) return false;
    return isExplicitlyActiveFlag(v);
  }
  if (Object.prototype.hasOwnProperty.call(row, "active")) {
    const v = row["active"];
    if (v != null && isExplicitInactive(v)) return false;
  }
  return true;
}

/**
 * Return the first non-empty coerced value for any of the given keys.
 */
function listingToNumber(value: unknown, fallback: number): number {
  const n =
    typeof value === "string" ? Number.parseFloat(value) : Number(value ?? NaN);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Return the first non-empty coerced value for any of the given keys.
 */
function pick(
  r: Record<string, unknown>,
  keys: string[],
  fallback: string = "",
): string {
  for (const k of keys) {
    if (!(k in r)) continue;
    const s = coerceString(r[k]).trim();
    if (s) return s;
  }
  return fallback;
}

/** Dedicated service title columns — do not confuse with seller `name`. */
const TITLE_COLUMNS = [
  "title",
  "service_title",
  "headline",
  "listing_title",
  "service_name",
] as const;

/** Seller/display columns (flat on `service_listings`), `name` is last intentionally. */
const PROVIDER_COLUMNS = [
  "provider",
  "provider_name",
  "provider_display_name",
  "listed_by_name",
  "listed_by",
  "posted_by",
  "seller_name",
  "seller_display_name",
  "offered_by_name",
  "offered_by",
  "student_name",
  "contact_name",
  "contact_full_name",
  "nickname",
  "display_name",
  "full_name",
  "seller",
  "name",
] as const;

/** Nested `profiles` / `profile` object from `.select('*,profiles(...)')`. */
function pickEmbeddedProfileRecord(
  row: Record<string, unknown>,
): Record<string, unknown> | null {
  const containerKeys = ["profiles", "profile"];
  for (const ck of containerKeys) {
    const v = row[ck];
    if (Array.isArray(v) && v.length > 0 && typeof v[0] === "object" && v[0] !== null) {
      return v[0] as Record<string, unknown>;
    }
    if (v && typeof v === "object" && !Array.isArray(v)) {
      return v as Record<string, unknown>;
    }
  }
  return null;
}

/**
 * Reads only `profiles.average_rating` and `profiles.total_reviews` from an embedded profile row.
 */
function providerRatingsFromProfilesRow(profile: Record<string, unknown>): {
  average_rating: number | null;
  total_reviews: number | null;
} {
  const totalRaw = profile["total_reviews"];
  if (totalRaw === undefined || totalRaw === null || totalRaw === "") {
    return { average_rating: null, total_reviews: null };
  }
  const total_reviews = Math.max(
    0,
    Math.round(listingToNumber(totalRaw, NaN)),
  );
  if (!Number.isFinite(total_reviews)) {
    return { average_rating: null, total_reviews: null };
  }
  const avgRaw = listingToNumber(profile["average_rating"], NaN);
  const average_rating =
    total_reviews > 0 && Number.isFinite(avgRaw)
      ? Math.min(5, Math.max(0, avgRaw))
      : null;
  return { average_rating, total_reviews };
}

/** From `profiles` / `profile` FK embed or similar (`.select(\`*,profiles(...)\`)`). */
function pickEmbeddedProfilesDisplay(row: Record<string, unknown>): string {
  const containerKeys = [
    "profiles",
    "profile",
    "seller_profile",
    "user_profiles",
    "students",
  ];
  const innerCols = [
    "full_name",
    "username",
    "name",
    "seller_name",
  ];
  for (const ck of containerKeys) {
    const v = row[ck];
    if (v == null) continue;
    if (Array.isArray(v)) {
      const head = v[0];
      if (head && typeof head === "object") {
        const p = pick(head as Record<string, unknown>, innerCols, "").trim();
        if (p) return p;
      }
    }
    if (typeof v === "object") {
      const p = pick(v as Record<string, unknown>, innerCols, "").trim();
      if (p) return p;
    }
  }
  return "";
}

/** Who is listed as offering the service (your Supabase/seeds). */
function resolveOfferedBy(row: Record<string, unknown>): string {
  const fromCols = pick(row, [...PROVIDER_COLUMNS], "").trim();
  if (fromCols) return fromCols;
  const fromEmbedded = pickEmbeddedProfilesDisplay(row);
  if (fromEmbedded) return fromEmbedded;
  return "";
}

const SLUG_TO_CATEGORY: Record<string, ServiceCategory> = {
  tutoring: "Tutoring",
  design: "Design",
  design_services: "Design",
  photo: "Photography",
  photography: "Photography",
  moving: "Moving help",
  movinghelp: "Moving help",
  "moving-help": "Moving help",
  "moving help": "Moving help",
  tech: "Tech support",
  "tech support": "Tech support",
  techsupport: "Tech support",
  "tech-support": "Tech support",
  laundry: "Laundry help",
  "laundry help": "Laundry help",
  laundryhelp: "Laundry help",
};

/**
 * Map DB/seed values to a UI `ServiceCategory` (case- and slug-tolerant; never discards a row for category alone).
 */
export function normalizeServiceCategoryFromDb(
  raw: string | null | undefined,
): ServiceCategory {
  if (raw == null) {
    return "Tutoring";
  }
  const t = String(raw).trim();
  if (!t) {
    return "Tutoring";
  }
  if (ALL_SERVICE_CATEGORIES.includes(t as ServiceCategory)) {
    return t as ServiceCategory;
  }
  const lower = t.toLowerCase();
  const byLower = ALL_SERVICE_CATEGORIES.find(
    (c) => c.toLowerCase() === lower,
  );
  if (byLower) {
    return byLower;
  }
  if (lower in SLUG_TO_CATEGORY) {
    return SLUG_TO_CATEGORY[lower] as ServiceCategory;
  }
  const dehyphen = lower.replace(/[-_]+/g, " ").trim();
  for (const c of ALL_SERVICE_CATEGORIES) {
    if (c.toLowerCase() === dehyphen) {
      return c;
    }
  }
  const noSpace = lower.replace(/[\s_-]/g, "");
  for (const c of ALL_SERVICE_CATEGORIES) {
    if (c.toLowerCase().replace(/[\s]/g, "") === noSpace) {
      return c;
    }
  }
  return "Tutoring";
}

function toRating(
  n: number | string | null | undefined,
): { rating: number; ratingLabel: string } {
  const num =
    typeof n === "string" ? Number.parseFloat(n) : (n as number | undefined);
  const v =
    n == null || (typeof n === "string" && n.trim() === "")
      ? NaN
      : Number(num);
  const rating = Number.isFinite(v) ? Math.min(5, Math.max(0, v)) : 0;
  return { rating, ratingLabel: rating.toFixed(1) };
}

/**
 * Maps a Supabase row to `ServiceListing`. Tolerates alternate column names, numeric
 * text fields, and category slugs so seeded rows are not dropped.
 */
export function mapServiceListingRow(row: LooseRow): ServiceListing | null {
  const r = row as Record<string, unknown>;

  const rawId =
    r["id"] ??
    r["listing_id"] ??
    r["service_listing_id"] ??
    r["service_id"] ??
    r["uuid"];
  const id =
    rawId == null || rawId === ""
      ? ""
      : coerceString(rawId).trim();
  if (!id) {
    return null;
  }

  const ambiguousSingleNameColumn = pick(r, ["name"], "").trim();
  const dedicatedTitleRaw = pick(r, [...TITLE_COLUMNS], "").trim();

  let offeredByDisplay = resolveOfferedBy(r);
  if (
    !offeredByDisplay.trim() &&
    !!dedicatedTitleRaw &&
    ambiguousSingleNameColumn
  ) {
    offeredByDisplay = ambiguousSingleNameColumn;
  }

  const title =
    dedicatedTitleRaw || ambiguousSingleNameColumn;
  const provider = offeredByDisplay;
  const categoryRaw = pick(
    r,
    ["category", "category_label", "service_category", "type"],
    "Tutoring",
  );
  const price = pick(
    r,
    ["price", "display_price", "rate", "price_label", "price_text"],
    "—",
  );
  const tag = pick(
    r,
    ["tag", "label", "badge", "subcategory", "course_tag"],
    "Listing",
  );
  const availability = pick(
    r,
    ["availability", "available", "when", "time_availability", "times"],
    "Contact for availability",
  );
  const summary = pick(
    r,
    [
      "summary",
      "description",
      "body",
      "short_description",
      "excerpt",
      "blurb",
    ],
    "Details available on the listing page.",
  );

  const category = normalizeServiceCategoryFromDb(categoryRaw);
  const { rating, ratingLabel } = toRating(r["rating"] as string | number | null | undefined);

  const aboutRaw = pick(r, ["about", "details", "long_description"], "");
  const about = aboutRaw.trim() ? aboutRaw : undefined;
  const campus = pick(
    r,
    ["campus_zone", "location", "zone", "campus_area", "neighborhood"],
    "",
  );
  const campusZone = campus.trim() ? campus : undefined;
  const peer = pick(
    r,
    ["peer_price_tag", "budget_label", "deal_tag", "value_tag"],
    "",
  );
  const peerPriceTag = peer.trim() ? peer : undefined;
  const profileRaw = pick(
    r,
    [
      "profile_id",
      "public_profile_id",
    ],
    "",
  );
  const providerProfileId = profileRaw.trim() ? profileRaw : null;

  const embeddedProfile = pickEmbeddedProfileRecord(r);
  const embeddedRatings = embeddedProfile
    ? providerRatingsFromProfilesRow(embeddedProfile)
    : { average_rating: null as number | null, total_reviews: null as number | null };

  return {
    id,
    title: title.trim() ? title : "Service listing",
    provider: provider.trim() ? provider.trim() : "Student provider",
    category,
    rating,
    ratingLabel,
    price: price.trim() ? price : "—",
    tag: tag.trim() ? tag : "Listing",
    availability: availability.trim() ? availability : "Contact for times",
    summary: summary.trim() ? summary : "See the listing for full details.",
    about,
    campusZone,
    peerPriceTag,
    providerProfileId,
    average_rating: embeddedRatings.average_rating,
    total_reviews: embeddedRatings.total_reviews,
  };
}
