/**
 * `public.service_listings` — default visibility column name in docs/RLS.
 * `isServiceListingRowPublished` also checks legacy `active` in row objects.
 */
export const SERVICE_LISTING_IS_ACTIVE = "is_active" as const;
