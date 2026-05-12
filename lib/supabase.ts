/**
 * Legacy plain `createClient` (no cookie adapter). **Do not use for Auth** — session cookies
 * will not sync with SSR. Prefer `getSupabaseBrowser()` or `getSupabaseServer()` from `@/lib/supabase/*`.
 */
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
