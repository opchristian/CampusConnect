import type { ServiceCategory } from "@/lib/browse/categories";

/** Mock provider profile (replace with API / DB). */
export type ProviderProfile = {
  /** Route param matches `profiles.id` (UUID) for Supabase-backed providers. */
  id: string;
  /** Always `profiles.id` — use for `service_listings.profile_id` and other FKs. */
  profilesId: string;
  name: string;
  /** Shown in the header; should match a real category. */
  category: ServiceCategory;
  bio: string;
  /** Primary area on campus. */
  campusZone: string;
  /** `profiles.average_rating` — null when `total_reviews` is 0. */
  average_rating: number | null;
  /** `profiles.total_reviews` — count of reviews (trigger-maintained). */
  total_reviews: number;
};

/** Public review row for provider profile — no `reviewer_email` (never loaded for display). */
export type ProviderPublicReview = {
  id: string;
  rating: number;
  reviewer_name: string;
  comment: string | null;
  /** ISO timestamp from `reviews.created_at`. */
  created_at: string;
};
