"use server";

import { ALL_SERVICE_CATEGORIES } from "@/lib/browse/categories";
import { ensureProfileForAuthUser } from "@/lib/profiles/ensure-profile-for-auth-user";
import { getSupabaseServer } from "@/lib/supabase/server";

const CONTACT_OPTIONS = ["CampusConnect chat", "Email", "Phone"] as const;

export type CreateServiceListingResult =
  | { ok: true }
  | { ok: false; error: string };

type CreateServiceListingInput = {
  title: string;
  category: string;
  price: string;
  campusZone: string;
  contactPreference: string;
  summary: string;
};

/**
 * Server-side validation (mirrors product rules; keeps bad rows out of Supabase).
 */
function validateListingPayload(input: CreateServiceListingInput): string | null {
  const title = input.title.trim();
  if (!title) return "Title is required.";

  const category = input.category.trim();
  if (!category) return "Category is required.";
  if (!ALL_SERVICE_CATEGORIES.includes(category as (typeof ALL_SERVICE_CATEGORIES)[number])) {
    return "Pick a category from the list.";
  }

  const price = input.price.trim();
  if (!price) return "Price is required.";

  const campusZone = input.campusZone.trim();
  if (!campusZone) return "Campus zone / location is required.";

  const preference = input.contactPreference.trim();
  if (!preference) return "Contact preference is required.";
  if (!CONTACT_OPTIONS.includes(preference as (typeof CONTACT_OPTIONS)[number])) {
    return "Choose a valid contact preference.";
  }

  const summary = input.summary.trim();
  if (!summary) return "Short description is required.";

  return null;
}

/**
 * Inserts one row into `public.service_listings`.
 *
 * Listing ownership uses Supabase Auth: `profile_id` is the authenticated user's UUID, matching
 * `public.profiles.id` for that user (see `ensureProfileForAuthUser`). No temporary seed ids.
 *
 * Requires RLS/policies that allow authenticated users to insert listings for their own `profile_id`.
 */
export async function createServiceListing(
  input: CreateServiceListingInput,
): Promise<CreateServiceListingResult> {
  const validationError = validateListingPayload(input);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  const supabase = await getSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.id?.trim() || !user.email?.trim()) {
    return { ok: false, error: "Please sign in to list a service." };
  }

  const profileSync = await ensureProfileForAuthUser(supabase, user);
  if (!profileSync.ok) {
    return {
      ok: false,
      error:
        profileSync.error ||
        "Could not prepare your profile before listing. Try signing in again.",
    };
  }

  // Second trim pass so DB only sees clean strings.
  const title = input.title.trim();
  const category = input.category.trim();
  const price = input.price.trim();
  const campus_zone = input.campusZone.trim();
  const contact_preference = input.contactPreference.trim();
  const summary = input.summary.trim();

  const { error } = await supabase.from("service_listings").insert({
    profile_id: user.id,
    title,
    category,
    price,
    summary,
    campus_zone,
    contact_preference,
    is_active: true,
  });

  if (error) {
    console.error("[createServiceListing]", error.message);
    return {
      ok: false,
      error: error.message || "Could not publish your listing. Try again.",
    };
  }

  return { ok: true };
}
