import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAnonKey, getSupabaseUrl } from "./env";

let browserClient: SupabaseClient | undefined;

/**
 * Browser Supabase client: **email/password sign-in/up** flows call `auth.signInWithPassword`,
 * etc., which writes HttpOnly/session cookies `@supabase/ssr` understands. **`middleware.ts`**
 * then runs `auth.getUser()` on each matched request so tokens refresh server-side early.
 */
export function getSupabaseBrowser(): SupabaseClient {
  if (typeof window === "undefined") {
    throw new Error(
      "getSupabaseBrowser() only runs in the browser. In Server Components, Route Handlers, and Server Actions, use getSupabaseServer() instead."
    );
  }
  if (!browserClient) {
    browserClient = createBrowserClient(getSupabaseUrl(), getSupabaseAnonKey());
  }
  return browserClient;
}
