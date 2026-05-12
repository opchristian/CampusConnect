import type { SupabaseClient } from "@supabase/supabase-js";
import type { EssentialsListing } from "@/lib/essentials/types";
import { mapItemTypeFromDb } from "@/lib/essentials/item-type";
import { essentialsPriceDisplay } from "@/lib/essentials/listing-price-label";
import { mapListingTypeFromDb } from "@/lib/essentials/listing-type";

const TABLE = "essentials";

/** Shown when embed + batch profile lookup yield no usable name (never throws). */
const FALLBACK_SELLER_DISPLAY = "Campus student";

const SELECT_COLUMNS =
  "id, item_type, title, listing_type, course_code, condition, price, seller_id, campus_zone, is_available, created_at";

type EssentialsRow = {
  id?: unknown;
  item_type?: unknown;
  title?: unknown;
  course_code?: unknown;
  condition?: unknown;
  price?: unknown;
  seller_id?: unknown;
  campus_zone?: unknown;
  is_available?: unknown;
  created_at?: unknown;
  listing_type?: unknown;
  profiles?: unknown;
};

/** Read `listing_type` from row (PostgREST uses snake_case; tolerate occasional client variance). */
function rawListingTypeFromRow(row: EssentialsRow): unknown {
  const r = row as Record<string, unknown>;
  const keys = [
    "listing_type",
    "listingtype",
    "listingType",
    "Listing_Type",
  ] as const;
  for (const k of keys) {
    const v = r[k];
    if (v !== undefined && v !== null && String(v).trim() !== "") {
      return v;
    }
  }
  return undefined;
}

/**
 * Category from `public.essentials.item_type` (Supabase snake_case).
 * Falls back to camelCase keys only for atypical client shapes.
 */
function itemTypeRawFromRow(row: EssentialsRow): unknown {
  const r = row as Record<string, unknown>;
  const primary = r.item_type;
  if (
    primary !== undefined &&
    primary !== null &&
    String(primary).trim() !== ""
  ) {
    return primary;
  }
  for (const k of ["itemType", "itemtype", "Item_Type"] as const) {
    const v = r[k];
    if (v !== undefined && v !== null && String(v).trim() !== "") {
      return v;
    }
  }
  return undefined;
}

function trimStr(v: unknown): string {
  if (v == null) return "";
  return String(v).trim();
}

/**
 * Display name from embedded `profiles` / `profile` relation (matches browse service pattern).
 */
function sellerDisplayFromEmbedded(row: EssentialsRow): string {
  const root = row as Record<string, unknown>;
  const containers = ["profiles", "profile", "seller_profile"];
  const nameKeys = ["full_name", "name", "display_name"];

  for (const ck of containers) {
    const v = root[ck];
    if (v == null) continue;
    const head =
      Array.isArray(v) && v.length > 0 && typeof v[0] === "object"
        ? (v[0] as Record<string, unknown>)
        : typeof v === "object" && !Array.isArray(v)
          ? (v as Record<string, unknown>)
          : null;
    if (!head) continue;
    for (const nk of nameKeys) {
      const s = trimStr(head[nk]);
      if (s) return s;
    }
  }
  return "";
}

/**
 * Batch-load display names — never throws. Omits IDs with no usable `full_name` so UI can use fallback.
 */
async function loadSellerNamesOptional(
  supabase: SupabaseClient,
  sellerIds: string[],
): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  if (sellerIds.length === 0) return names;

  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", sellerIds);

    if (error || data == null) {
      return names;
    }

    const rows = Array.isArray(data) ? data : [];
    for (const row of rows) {
      const id = trimStr((row as { id?: unknown }).id);
      const fn = (row as { full_name?: unknown }).full_name;
      const name =
        typeof fn === "string" && fn.trim() ? fn.trim() : "";
      if (id && name) names.set(id, name);
    }
  } catch {
    /* RLS/network — essentials rows still render with FALLBACK_SELLER_DISPLAY */
  }

  return names;
}

function mapRow(
  row: EssentialsRow,
  sellerNames: Map<string, string>,
): EssentialsListing | null {
  const id = trimStr(row.id);
  const itemType = mapItemTypeFromDb(itemTypeRawFromRow(row));
  const title = trimStr(row.title);
  const sellerId = trimStr(row.seller_id);
  const createdAtIso = trimStr(row.created_at);
  if (!id || !itemType || !title || !sellerId) {
    return null;
  }
  const rawLt = rawListingTypeFromRow(row);
  let listingType = mapListingTypeFromDb(rawLt);
  const priceRaw = row.price;
  const parsed =
    typeof priceRaw === "number"
      ? priceRaw
      : Number.parseFloat(String(priceRaw));

  let priceAmount: number;
  if (listingType === "Free") {
    priceAmount = 0;
  } else if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  } else {
    priceAmount = parsed;
  }

  const rawLtNormalized =
    rawLt == null
      ? ""
      : String(rawLt)
          .normalize("NFKC")
          .replace(/^['"]+|['"]+$/g, "")
          .trim();
  if (!rawLtNormalized && priceAmount === 0) {
    listingType = "Free";
  }

  const fromEmbed = sellerDisplayFromEmbedded(row);
  const fromMap = sellerNames.get(sellerId)?.trim();
  const sellerDisplayName =
    fromEmbed || fromMap || FALLBACK_SELLER_DISPLAY;

  const priceLabel = essentialsPriceDisplay(listingType, priceAmount);

  return {
    id,
    itemType,
    listingType,
    title,
    courseCode: trimStr(row.course_code).toUpperCase(),
    condition: trimStr(row.condition),
    priceLabel,
    priceAmount,
    campusZone: trimStr(row.campus_zone),
    sellerId,
    sellerDisplayName,
    isAvailable: Boolean(row.is_available),
    createdAtIso: createdAtIso || new Date().toISOString(),
  };
}

async function fetchAvailablePlainThenMapSafe(
  supabase: SupabaseClient,
): Promise<EssentialsListing[]> {
  let data: unknown;
  try {
    const res = await supabase
      .from(TABLE)
      .select(SELECT_COLUMNS)
      .eq("is_available", true)
      .order("created_at", { ascending: false });

    if (res.error || res.data == null) {
      return [];
    }
    data = res.data;
  } catch {
    return [];
  }

  const rows = Array.isArray(data) ? (data as EssentialsRow[]) : [];
  const sellerIds = [
    ...new Set(rows.map((r) => trimStr(r.seller_id)).filter(Boolean)),
  ];
  let sellerNames = new Map<string, string>();
  try {
    sellerNames = await loadSellerNamesOptional(supabase, sellerIds);
  } catch {
    sellerNames = new Map();
  }

  const out: EssentialsListing[] = [];
  for (const row of rows) {
    try {
      const m = mapRow(row, sellerNames);
      if (m) out.push(m);
    } catch {
      continue;
    }
  }
  return out;
}

/**
 * Public browse: only `is_available = true`.
 * Plain `select` keeps `listing_type` on every row (no profile-embed shape quirks).
 */
export async function fetchEssentialsBrowseListings(
  supabase: SupabaseClient,
): Promise<EssentialsListing[]> {
  return fetchAvailablePlainThenMapSafe(supabase);
}

/** Seller dashboard: available + unavailable. */
export async function fetchSellerEssentialsListings(
  supabase: SupabaseClient,
  sellerProfileId: string,
): Promise<EssentialsListing[]> {
  const sid = sellerProfileId.trim();
  if (!sid) return [];

  try {
    const res = await supabase
      .from(TABLE)
      .select(SELECT_COLUMNS)
      .eq("seller_id", sid)
      .order("created_at", { ascending: false });

    if (res.error || res.data == null) {
      return [];
    }

    const rows = Array.isArray(res.data) ? (res.data as EssentialsRow[]) : [];
    let sellerNames = new Map<string, string>();
    try {
      sellerNames = await loadSellerNamesOptional(supabase, [sid]);
    } catch {
      sellerNames = new Map();
    }

    const out: EssentialsListing[] = [];
    for (const row of rows) {
      try {
        const m = mapRow(row, sellerNames);
        if (m) out.push(m);
      } catch {
        continue;
      }
    }
    return out;
  } catch {
    return [];
  }
}
