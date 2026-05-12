const URL_KEY = "NEXT_PUBLIC_SUPABASE_URL" as const;
const ANON_KEY = "NEXT_PUBLIC_SUPABASE_ANON_KEY" as const;

/** Project URL (Settings → API in Supabase). */
export function getSupabaseUrl(): string {
  const url = process.env[URL_KEY];
  if (!url?.trim()) {
    throw new Error(
      `Missing ${URL_KEY}. Add it to .env.local (Supabase: Settings → API → Project URL).`
    );
  }
  return url.trim();
}

/** Public anon key (Settings → API). Safe in the browser. */
export function getSupabaseAnonKey(): string {
  const key = process.env[ANON_KEY];
  if (!key?.trim()) {
    throw new Error(
      `Missing ${ANON_KEY}. Add it to .env.local (Supabase: Settings → API → anon public).`
    );
  }
  return key.trim();
}
