"use server";

import type { EnsureProfileResult } from "@/lib/profiles/ensure-profile-for-auth-user";
import { ensureProfileForAuthUser } from "@/lib/profiles/ensure-profile-for-auth-user";
import { getSupabaseServer } from "@/lib/supabase/server";

export type { EnsureProfileResult };

/**
 * Creates `profiles` when missing (same `id` as Auth UID). Safe to call after sign-up / sign-in.
 */
export async function ensureProfileAfterAuthAction(input?: {
  fullName?: string | null;
}): Promise<EnsureProfileResult> {
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.id || !user.email) {
    return {
      ok: false,
      error: "You must be signed in to sync your profile.",
    };
  }

  return ensureProfileForAuthUser(supabase, user, {
    fullName: input?.fullName,
  });
}
