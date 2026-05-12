import "server-only";

import type { User } from "@supabase/supabase-js";
import { getSupabaseServer } from "@/lib/supabase/server";

/**
 * Returns the **verified** auth user (`getUser()` hits Auth to validate JWT when present).
 *
 * **Signed-out browsers** are typical on public routes (`/`, `/browse`, etc.): Supabase responds
 * with `user === null` and may attach an AuthError (`"Auth session missing!"`). That is not an
 * application failure — return `null` quietly so SSR (e.g. `SiteHeader`) can show Sign in without
 * tripping Next.js dev overlays (`console.error` in RSC is treated like a fatal error UX).
 *
 * Protected routes can branch on `null` later; dashboards are not gated here yet.
 */
export async function getSupabaseAuthUser(): Promise<User | null> {
  try {
    const supabase = await getSupabaseServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user ?? null;
  } catch {
    // Network / malformed cookie edge cases — treat like anonymous for navbar + public SSR.
    return null;
  }
}
