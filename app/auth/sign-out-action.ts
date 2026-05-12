"use server";

import { redirect } from "next/navigation";

import { getSupabaseServer } from "@/lib/supabase/server";

/**
 * Ends the Supabase Auth session globally and redirects home. Used by the header `<form>`
 * so sign-out works without importing profile-related server actions into client bundles.
 */
export async function signOutAction(): Promise<void> {
  const supabase = await getSupabaseServer();
  const { error } = await supabase.auth.signOut({ scope: "global" });

  if (error) {
    console.error("[signOutAction]", error.message);
  }

  redirect("/");
}
