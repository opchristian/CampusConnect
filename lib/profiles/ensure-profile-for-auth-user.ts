import type { SupabaseClient, User } from "@supabase/supabase-js";

const TABLE = "profiles";

function formatSupabaseProfileError(
  label: string,
  err: { message: string; code?: string; hint?: string; details?: string },
): string {
  const parts = [label + ": " + err.message];
  if (err.code) parts.push(`Code: ${err.code}.`);
  if (err.hint) parts.push(`Hint: ${err.hint}`);
  if (err.details && err.details !== err.message)
    parts.push(`Details: ${err.details}`);
  if (/permission denied|RLS|row-level security/i.test(err.message))
    parts.push(
      "Ensure Supabase policies allow authenticated users to INSERT/SELECT their own profiles row (auth.uid() = id).",
    );
  return parts.join(" ");
}

export type AuthUserProfileSource = Pick<User, "id" | "email" | "user_metadata">;

function fullNameFromAuthMetadata(
  meta: User["user_metadata"],
): string | undefined {
  if (!meta || typeof meta !== "object") return undefined;
  const raw = meta.full_name ?? meta.name;
  if (typeof raw !== "string") return undefined;
  const t = raw.trim();
  return t.length > 0 ? t : undefined;
}

export type EnsureProfileResult =
  | { ok: true; created: boolean }
  | { ok: false; error: string };

/**
 * Fallback display name when sign-up did not collect a separate full name.
 * Uses the email local-part with simple punctuation → word splitting.
 */
export function deriveDisplayNameFromEmail(email: string): string {
  const trimmed = email.trim();
  const local = trimmed.split("@")[0]?.trim() ?? "";
  if (!local) return "Campus student";

  const words = local
    .replace(/[._+-]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const titled = words
    .map((w) => {
      const lower = w.toLowerCase();
      return lower.slice(0, 1).toUpperCase() + lower.slice(1);
    })
    .join(" ");

  return titled.trim() || "Campus student";
}

/**
 * Ensures `public.profiles` has one row keyed by Auth (`profiles.id` = `auth.users.id`).
 * Does not touch existing rows (seed slugs / UUIDs stay as-is). Idempotent for retries.
 *
 * Requires Supabase RLS (or policies) that allow the signed-in user to `SELECT`/`INSERT`
 * their own row (`id = auth.uid()`). See `supabase/policies/profiles_rls_own_row_example.sql`.
 */
export async function ensureProfileForAuthUser(
  supabase: SupabaseClient,
  user: AuthUserProfileSource,
  options?: { fullName?: string | null },
): Promise<EnsureProfileResult> {
  const id = user.id?.trim();
  const email = user.email?.trim();
  if (!id || !email) {
    return { ok: false, error: "Missing auth user id or email." };
  }

  console.info("[ensureProfileForAuthUser] checking profile row", {
    authUserId: id,
    email,
  });

  const { data: existing, error: selectError } = await supabase
    .from(TABLE)
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (selectError) {
    console.error("[ensureProfileForAuthUser] select failed", {
      message: selectError.message,
      code: selectError.code,
      hint: selectError.hint,
    });
    return {
      ok: false,
      error: formatSupabaseProfileError("Could not check profiles", selectError),
    };
  }

  if (existing) {
    console.info("[ensureProfileForAuthUser] profile already exists", { authUserId: id });
    return { ok: true, created: false };
  }

  const trimmedName = options?.fullName?.trim();
  const metaName = fullNameFromAuthMetadata(user.user_metadata);
  const full_name =
    trimmedName && trimmedName.length > 0
      ? trimmedName
      : metaName && metaName.length > 0
        ? metaName
        : deriveDisplayNameFromEmail(email);

  /** Only columns present on `public.profiles` (no `category` — that lives on `service_listings`). */
  const row = {
    id,
    email,
    full_name,
    bio: "CampusConnect member",
    campus_zone: "Campus",
    rating: 0,
  };

  console.info("[ensureProfileForAuthUser] inserting profile row", {
    payload: row,
  });

  const { error: insertError } = await supabase.from(TABLE).insert(row);

  if (insertError) {
    // Concurrent sign-up / double-submit — row appeared between SELECT and INSERT.
    if (insertError.code === "23505") {
      console.info("[ensureProfileForAuthUser] insert skipped — duplicate key (already inserted)", {
        authUserId: id,
      });
      return { ok: true, created: false };
    }
    console.error("[ensureProfileForAuthUser] insert failed", {
      message: insertError.message,
      code: insertError.code,
      details: insertError.details,
      hint: insertError.hint,
      payload: row,
    });
    return {
      ok: false,
      error: formatSupabaseProfileError("Could not create profile", insertError),
    };
  }

  console.info("[ensureProfileForAuthUser] profile row inserted", {
    authUserId: id,
  });

  return { ok: true, created: true };
}
