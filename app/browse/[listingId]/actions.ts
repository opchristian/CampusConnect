"use server";

import { SERVICE_LISTING_IS_ACTIVE } from "@/lib/browse/service-listing-columns";
import { insertBookingParticipantNotification } from "@/lib/notifications/insert-booking-notification";
import { ensureProfileForAuthUser } from "@/lib/profiles/ensure-profile-for-auth-user";
import { getSupabaseServer } from "@/lib/supabase/server";

const BOOKING_REQUESTS_TABLE = "booking_requests";
const SERVICE_LISTINGS_TABLE = "service_listings";

/** Public listing requests start in this workflow state until providers act (auth will narrow who can mutate). */
const BOOKING_INITIAL_STATUS = "pending" as const;

function formatInsertError(err: {
  message: string;
  code?: string;
  details?: string | null;
  hint?: string | null;
}): string {
  const parts = [err.message];
  if (err.code) parts.push(`(${err.code})`);
  if (err.details) parts.push(String(err.details));
  if (err.hint) parts.push(`Hint: ${err.hint}`);
  return parts.join(" ");
}

export type CreateBookingRequestInput = {
  serviceListingId: string;
  requesterName: string;
  requesterEmail: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
};

export type CreateBookingRequestResult =
  | { ok: true }
  | {
      ok: false;
      /** Human-readable banner when insert / lookup fails entirely. */
      error?: string;
      /** Inline field helpers from server validation. */
      fieldErrors?: Partial<Record<keyof CreateBookingRequestInput, string>>;
    };

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Normalize profile UUIDs for stable equality checks. */
function normProfileId(id: string): string {
  return id.trim().toLowerCase();
}

/** Minimal student-email shape check — tighten when CampusConnect adopts an email library. */
function isProbablyValidEmail(email: string): boolean {
  const t = email.trim();
  if (t.length < 5 || t.length > 320) return false;
  const at = t.indexOf("@");
  const dot = t.lastIndexOf(".");
  return at >= 1 && dot > at + 1 && dot < t.length - 1;
}

/**
 * 1) Requires a signed-in student (`requester_profile_id` = Auth user id = `profiles.id`).
 * 2) Ensures `profiles` row exists via `ensureProfileForAuthUser`.
 * 3) Load the visible listing (`is_active`) to read `provider_profile_id` from `profile_id`
 *    (never trust client-sent provider id).
 * 4) Validate text fields server-side.
 * 5) INSERT `booking_requests` with `status: pending`; store `requester_email` for notifications/contact.
 */
export async function createBookingRequest(
  input: CreateBookingRequestInput,
): Promise<CreateBookingRequestResult> {
  const listingId = input.serviceListingId?.trim();
  if (!listingId) {
    return { ok: false, error: "Missing service listing.", fieldErrors: {} };
  }

  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.id?.trim()) {
    return {
      ok: false,
      error: "Please sign in to request this service.",
    };
  }

  const ensured = await ensureProfileForAuthUser(supabase, user);
  if (!ensured.ok) {
    return {
      ok: false,
      error:
        ensured.error ||
        "Could not sync your profile before booking. Try signing in again.",
    };
  }

  const fieldErrors: Partial<Record<keyof CreateBookingRequestInput, string>> =
    {};

  const name = input.requesterName?.trim() ?? "";
  if (!name) fieldErrors.requesterName = "Name is required.";

  const authEmail = user.email?.trim() ? normalizeEmail(user.email) : "";
  const formEmail = normalizeEmail(input.requesterEmail ?? "");
  const email = authEmail || formEmail;
  if (!email) fieldErrors.requesterEmail = "Email is required.";
  else if (!isProbablyValidEmail(email)) fieldErrors.requesterEmail = "Enter a valid email address.";

  const preferredDate = input.preferredDate?.trim() ?? "";
  if (!preferredDate) fieldErrors.preferredDate = "Preferred date is required.";

  const preferredTime = input.preferredTime?.trim() ?? "";
  if (!preferredTime) fieldErrors.preferredTime = "Preferred time is required.";

  const message = input.message?.trim() ?? "";
  if (!message) fieldErrors.message = "Please add a short message about what you need.";

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }
  const { data: listingRow, error: listingErr } = await supabase
    .from(SERVICE_LISTINGS_TABLE)
    .select("id, profile_id, title")
    .eq("id", listingId)
    .eq(SERVICE_LISTING_IS_ACTIVE, true)
    .maybeSingle();

  if (listingErr) {
    console.error(
      "[createBookingRequest] listing fetch error",
      listingErr.code,
      listingErr.message,
      listingErr.details ?? "",
      listingErr.hint ?? "",
    );
    return {
      ok: false,
      error: "Could not verify this listing. Try again shortly.",
    };
  }

  const row = listingRow as Record<string, unknown> | null;
  if (!row) {
    return { ok: false, error: "This listing is unavailable or inactive." };
  }

  const providerProfileId =
    typeof row["profile_id"] === "string"
      ? row["profile_id"].trim()
      : row["profile_id"] != null
        ? String(row["profile_id"]).trim()
        : "";

  if (!providerProfileId) {
    return {
      ok: false,
      error:
        "This listing is not linked to a provider profile yet, so bookings are disabled.",
    };
  }

  const requesterProfileId = user.id.trim();
  if (normProfileId(providerProfileId) === normProfileId(requesterProfileId)) {
    return {
      ok: false,
      error: "You cannot book your own service.",
    };
  }

  const listingTitleRaw =
    typeof row["title"] === "string" ? row["title"].trim() : "";
  const listingTitleForNotify =
    listingTitleRaw.length > 0 ? listingTitleRaw : "your service";

  const insertRow = {
    service_listing_id: listingId,
    provider_profile_id: providerProfileId,
    requester_profile_id: requesterProfileId,
    requester_name: name,
    requester_email: email,
    preferred_date: preferredDate,
    preferred_time: preferredTime,
    message,
    status: BOOKING_INITIAL_STATUS,
  };

  // Require a round-trip row so we never show success on RLS/no-op inserts that omit `error`.
  const { data: insertedRows, error: insertErr } = await supabase
    .from(BOOKING_REQUESTS_TABLE)
    .insert([insertRow])
    .select("id");

  if (insertErr) {
    console.error(
      "[createBookingRequest] Supabase insert error",
      insertErr.code,
      insertErr.message,
      insertErr.details ?? "",
      insertErr.hint ?? "",
    );
    return {
      ok: false,
      error: formatInsertError(insertErr),
    };
  }

  if (!insertedRows?.length) {
    console.error(
      "[createBookingRequest] insert returned no rows (often RLS: allow INSERT and SELECT for RETURNING on booking_requests).",
      { listingId, providerProfileIdLen: providerProfileId.length },
    );
    return {
      ok: false,
      error:
        "Supabase did not return a new booking row. Enable INSERT on booking_requests for the anon key, and allow SELECT on the same table so PostgREST can return the new id (or check the Supabase API logs).",
    };
  }

  const newBookingId = String(
    (insertedRows[0] as { id?: unknown }).id ?? "",
  ).trim();
  if (newBookingId) {
    await insertBookingParticipantNotification(supabase, {
      recipientProfileId: providerProfileId,
      actorProfileId: requesterProfileId,
      bookingRequestId: newBookingId,
      type: "booking_request_received",
      title: "New booking request",
      body: `${name} requested ${listingTitleForNotify}. Preferred ${preferredDate} at ${preferredTime}.`,
    });
  }

  return { ok: true };
}
