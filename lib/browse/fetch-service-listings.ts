import { hydrateListingsFromProfiles } from "@/lib/provider/fetch-provider-profile";
import { getSupabaseServer } from "@/lib/supabase/server";
import {
  isServiceListingRowPublished,
  mapServiceListingRow,
  type ServiceListingRow,
} from "./service-listing-row";
import { SERVICE_LISTING_IS_ACTIVE } from "./service-listing-columns";
import type { ServiceListing } from "./types";

const TABLE = "service_listings";

/**
 * Load `profiles.average_rating` and `profiles.total_reviews` with each listing via FK `profile_id`.
 * If PostgREST rejects the embed (RLS/schema), callers fall back to `*` + `hydrateListingsFromProfiles`.
 */
const SERVICE_LISTING_WITH_PROFILE_SELECT =
  "*,profiles(id,full_name,bio,campus_zone,primary_category,rating,average_rating,total_reviews)";

function mapRows(rows: ServiceListingRow[] | null): ServiceListing[] {
  if (!rows?.length) return [];
  return rows
    .map((row) => mapServiceListingRow(row))
    .filter((l): l is ServiceListing => l != null);
}

/** Filter raw Supabase rows so we only map “published” listings (flags, not fragile SQL). */
function filterPublishedRows(
  rows: ServiceListingRow[] | null | undefined,
): ServiceListingRow[] {
  if (!rows?.length) return [];
  return rows.filter((row) =>
    isServiceListingRowPublished(row as Record<string, unknown>),
  );
}

/** PostgREST query restricted to publicly visible rows (`is_active` only — see Browse page). */
async function selectPublicBrowseListingsOrdered(supabase: Awaited<
  ReturnType<typeof getSupabaseServer>
>) {
  const withOrder = await supabase
    .from(TABLE)
    .select(SERVICE_LISTING_WITH_PROFILE_SELECT)
    .eq(SERVICE_LISTING_IS_ACTIVE, true)
    .order("id", { ascending: true });
  if (!withOrder.error) {
    return withOrder;
  }
  console.error(
    "[fetchServiceListings] public browse embed+order failed:",
    withOrder.error.message,
  );
  const starOrder = await supabase
    .from(TABLE)
    .select("*")
    .eq(SERVICE_LISTING_IS_ACTIVE, true)
    .order("id", { ascending: true });
  if (!starOrder.error) {
    return starOrder;
  }
  console.error(
    "[fetchServiceListings] public browse order(id) failed:",
    starOrder.error.message,
  );
  return await supabase.from(TABLE).select("*").eq(SERVICE_LISTING_IS_ACTIVE, true);
}

/** Supabase commonly returns `{ data: [] | null }`; normalize before mapping. */
function rowsFromFetch(data: unknown): ServiceListingRow[] {
  if (data == null) return [];
  if (Array.isArray(data)) return data as ServiceListingRow[];
  return [data as ServiceListingRow];
}

/**
 * Public marketplace (/browse): listings with `is_active = true` only (DB filter + app guard).
 * Inactive rows stay queryable from the provider dashboard (`/my-services`) via a separate fetch.
 */
export async function fetchActiveServiceListings(): Promise<ServiceListing[]> {
  const supabase = await getSupabaseServer();
  const { data, error } = await selectPublicBrowseListingsOrdered(supabase);
  if (error) {
    console.error("[fetchActiveServiceListings]", error.message);
    return [];
  }
  const published = filterPublishedRows(rowsFromFetch(data));
  const mapped = mapRows(published);
  return hydrateListingsFromProfiles(supabase, mapped);
}

/**
 * Public listing detail: inactive rows resolve to null so deep links cannot expose them.
 */
export async function fetchActiveServiceListingById(
  id: string,
): Promise<ServiceListing | null> {
  if (!id.trim()) return null;
  const supabase = await getSupabaseServer();
  let { data, error } = await supabase
    .from(TABLE)
    .select(SERVICE_LISTING_WITH_PROFILE_SELECT)
    .eq("id", id.trim())
    .eq(SERVICE_LISTING_IS_ACTIVE, true)
    .maybeSingle();

  if (error) {
    console.warn(
      "[fetchActiveServiceListingById] embed select failed, retrying without embed:",
      error.message,
    );
    const fb = await supabase
      .from(TABLE)
      .select("*")
      .eq("id", id.trim())
      .eq(SERVICE_LISTING_IS_ACTIVE, true)
      .maybeSingle();
    data = fb.data;
    error = fb.error;
  }

  if (error) {
    console.error("[fetchActiveServiceListingById]", error.message);
    return null;
  }
  if (!data) return null;
  const r = data as ServiceListingRow;
  if (!isServiceListingRowPublished(r as Record<string, unknown>)) {
    return null;
  }
  const listing = mapServiceListingRow(r);
  if (!listing) return null;
  const [hydrated] = await hydrateListingsFromProfiles(supabase, [listing]);
  return hydrated;
}

/**
 * Listings for a provider’s public profile — same `is_active = true` rule as Browse.
 * (Inactive listings are only listed on `/my-services` for the owning profile.)
 */
export async function fetchActiveServiceListingsByProviderProfileId(
  profilesId: string,
): Promise<ServiceListing[]> {
  if (!profilesId.trim()) return [];
  const supabase = await getSupabaseServer();
  let { data, error } = await supabase
    .from(TABLE)
    .select(SERVICE_LISTING_WITH_PROFILE_SELECT)
    .eq("profile_id", profilesId.trim())
    .eq(SERVICE_LISTING_IS_ACTIVE, true);

  if (error) {
    console.warn(
      "[fetchByProvider] embed select failed, retrying without embed:",
      error.message,
    );
    const fb = await supabase
      .from(TABLE)
      .select("*")
      .eq("profile_id", profilesId.trim())
      .eq(SERVICE_LISTING_IS_ACTIVE, true);
    data = fb.data;
    error = fb.error;
  }

  if (error) {
    console.error("[fetchByProvider] profile_id", error.message);
    return [];
  }

  const published = filterPublishedRows(rowsFromFetch(data));
  const mapped = mapRows(
    published.sort((x, y) => {
      const ax = (x as Record<string, unknown>)["title"];
      const ay = (y as Record<string, unknown>)["title"];
      return String(ax ?? "").localeCompare(String(ay ?? ""));
    }),
  );
  return hydrateListingsFromProfiles(supabase, mapped);
}
