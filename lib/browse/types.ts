import type { ServiceCategory } from "./categories";

export type ServiceListing = {
  id: string;
  title: string;
  provider: string;
  category: ServiceCategory;
  /** FK toward `profiles` (`service_listings.profile_id`), after mapping. */
  providerProfileId?: string | null;
  /**
   * `/provider/[providerId]` segment — Supabase `profiles.id` (UUID).
   */
  providerRouteSegment?: string | null;
  /** Numeric rating for sorting / future use. */
  rating: number;
  /** Pre-formatted for display, e.g. "4.9". */
  ratingLabel: string;
  price: string;
  tag: string;
  availability: string;
  /** One line shown on the card body. */
  summary: string;
  /** Longer details used on the listing page. */
  about?: string;
  /** Optional sub-area for trust / locality context. */
  campusZone?: string;
  /** Optional budget-conscious / peer-price label (not a second “tag” field). */
  peerPriceTag?: string;
  /**
   * From provider `profiles.average_rating` (joined on list fetch + hydrate). Trigger-maintained — never average in UI.
   */
  average_rating: number | null;
  /**
   * From provider `profiles.total_reviews`. `null` until profile data is loaded.
   */
  total_reviews: number | null;
};
