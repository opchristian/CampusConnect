"use server";

import { revalidatePath } from "next/cache";

import { getSupabaseServer } from "@/lib/supabase/server";

const TABLE = "profiles";

/** Bio optional on submit but capped to keep listings/provider cards readable. */
const MAX_BIO_LENGTH = 1200;

export type UpdateMyProfileFieldErrors = {
  full_name?: string;
  bio?: string;
  campus_zone?: string;
};

export type UpdateMyProfileResult =
  | { ok: true }
  | {
      ok: false;
      error?: string;
      fieldErrors?: UpdateMyProfileFieldErrors;
    };

/**
 * Updates only `full_name`, `bio`, and `campus_zone` on `public.profiles` for the **current session user**.
 * Row is keyed by Auth UID (`profiles.id`); email and rating are never changed here.
 */
export async function updateMyProfileAction(input: {
  full_name: string;
  bio: string;
  campus_zone: string;
}): Promise<UpdateMyProfileResult> {
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const uid = user?.id?.trim();
  if (!uid) {
    return { ok: false, error: "You must be signed in to update your profile." };
  }

  const full_name = input.full_name.trim();
  const campus_zone = input.campus_zone.trim();
  const bio = input.bio.trim();

  const fieldErrors: UpdateMyProfileFieldErrors = {};

  if (!full_name) {
    fieldErrors.full_name = "Full name is required.";
  }
  if (!campus_zone) {
    fieldErrors.campus_zone = "Campus zone is required.";
  }
  if (bio.length > MAX_BIO_LENGTH) {
    fieldErrors.bio = `Bio must be ${MAX_BIO_LENGTH} characters or fewer (currently ${bio.length}).`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  const { data, error } = await supabase
    .from(TABLE)
    .update({
      full_name,
      bio,
      campus_zone,
    })
    .eq("id", uid)
    .select("id");

  if (error) {
    console.error("[updateMyProfileAction]", error.message);
    return {
      ok: false,
      error:
        error.message ||
        "Could not save your profile. Check Supabase policies or try again.",
    };
  }

  const rows = Array.isArray(data) ? data.length : data ? 1 : 0;
  if (rows === 0) {
    return {
      ok: false,
      error:
        "No profile was updated. Your row may be missing or RLS may block updates for your account.",
    };
  }

  revalidatePath("/account");
  return { ok: true };
}
