import "server-only";

import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabaseAnonKey, getSupabaseUrl } from "./env";

/**
 * Use in **Server Components**, **Route Handlers**, and **Server Actions** so the session
 * is read from HTTP cookies. Token refresh should run in **`middleware.ts`** (`getUser`),
 * since RSC/Actions cannot always attach Supabase’s no-store headers when `setAll` fires.
 *
 * **`setAll` second argument** carries cache directives for auth cookie responses — Next’s
 * `cookies()` helper cannot mirror those headers; middleware owns the hardened path.
 */
export async function getSupabaseServer(): Promise<SupabaseClient> {
  const cookieStore = await cookies();
  return createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet, _responseHeaders) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Middleware is responsible for session refresh writes on most navigations.
        }
      },
    },
  });
}
