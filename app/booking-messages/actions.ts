"use server";

import { revalidatePath } from "next/cache";
import { insertBookingParticipantNotification } from "@/lib/notifications/insert-booking-notification";
import { deriveDisplayNameFromEmail } from "@/lib/profiles/ensure-profile-for-auth-user";
import { getSupabaseServer } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";

const TABLE = "booking_messages";

const MAX_LEN = 4000;

/** Row shape for `booking_messages` chat inserts. Use `message` only — `body` is legacy/nullable and must not carry chat text. */
type BookingMessageInsertRow = {
  booking_request_id: string;
  sender_profile_id: string;
  sender_name: string;
  message: string;
};

function senderDisplayNameFromUser(user: User): string {
  const meta = user.user_metadata;
  if (meta && typeof meta === "object") {
    const n = meta.full_name ?? meta.name;
    if (typeof n === "string" && n.trim()) return n.trim();
  }
  const email = user.email?.trim();
  if (email) return deriveDisplayNameFromEmail(email);
  return "CampusConnect member";
}

export type SendBookingMessageResult =
  | { ok: true; notificationWarning?: string }
  | { ok: false; error: string };

function normPid(id: string): string {
  return id.trim().toLowerCase();
}

/** Passed from My Requests / My Services SSR so we do not depend on a second `booking_requests` SELECT (often blocked by RLS). */
export type BookingMessageParticipants = {
  requesterProfileId: string;
  providerProfileId: string;
};

function resolveNotificationRecipient(
  senderProfileId: string,
  requesterProfileId: string,
  providerProfileId: string,
): string | null {
  const s = normPid(senderProfileId);
  const requesterId = requesterProfileId.trim();
  const providerId = providerProfileId.trim();
  if (!requesterId || !providerId) return null;
  if (s === normPid(requesterId)) return providerId;
  if (s === normPid(providerId)) return requesterId;
  return null;
}

/**
 * Follow-up chat on an existing booking. RLS requires sender = auth.uid() and participation on the booking.
 * After a successful insert, notifies the other participant via `notifications` (type `new_booking_message`).
 */
export async function sendBookingMessage(
  bookingRequestId: string,
  messageText: string,
  participants?: BookingMessageParticipants | null,
): Promise<SendBookingMessageResult> {
  const bookingId = bookingRequestId.trim();
  const message = messageText.trim();
  if (!bookingId) {
    return { ok: false, error: "Missing booking." };
  }
  if (!message) {
    return { ok: false, error: "Message cannot be empty." };
  }
  if (message.length > MAX_LEN) {
    return { ok: false, error: `Message is too long (${MAX_LEN} characters max).` };
  }

  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.id?.trim()) {
    return { ok: false, error: "Sign in required." };
  }
  const senderId = user.id.trim();

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", senderId)
    .maybeSingle();

  const profileName =
    profileRow &&
    typeof (profileRow as { full_name?: unknown }).full_name === "string"
      ? String((profileRow as { full_name: string }).full_name).trim()
      : "";
  const sender_name =
    profileName.length > 0 ? profileName : senderDisplayNameFromUser(user);

  const insertRow: BookingMessageInsertRow = {
    booking_request_id: bookingId,
    sender_profile_id: senderId,
    sender_name,
    message,
  };

  const { data, error } = await supabase.from(TABLE).insert(insertRow).select("id");

  if (error) {
    console.error("[sendBookingMessage]", error.message);
    if (/row-level security|RLS|permission denied/i.test(error.message)) {
      return { ok: false, error: "You cannot message this booking." };
    }
    return { ok: false, error: error.message || "Could not send message." };
  }

  const inserted = Array.isArray(data) ? data.length : data ? 1 : 0;
  if (!inserted) {
    return {
      ok: false,
      error: "Message was not saved. Check booking_messages table and RLS.",
    };
  }

  let notificationWarning: string | undefined;

  const uiRequester = participants?.requesterProfileId?.trim() ?? "";
  const uiProvider = participants?.providerProfileId?.trim() ?? "";
  let requesterId = uiRequester;
  let providerId = uiProvider;

  if (!requesterId || !providerId) {
    const { data: bookingRow, error: bookingErr } = await supabase
      .from("booking_requests")
      .select("requester_profile_id, provider_profile_id")
      .eq("id", bookingId)
      .maybeSingle();

    if (bookingErr) {
      console.error("[sendBookingMessage] booking lookup for notification", bookingErr.message);
      notificationWarning =
        "Message sent, but we couldn't load this booking to notify the other person.";
    } else if (!bookingRow) {
      console.warn(
        "[sendBookingMessage] no booking_requests row for notification (RLS or missing id)",
        { bookingId },
      );
      notificationWarning =
        "Message sent, but no booking was found to notify the other person.";
    } else {
      const br = bookingRow as {
        requester_profile_id?: unknown;
        provider_profile_id?: unknown;
      };
      requesterId = String(br.requester_profile_id ?? "").trim();
      providerId = String(br.provider_profile_id ?? "").trim();
    }
  }

  if (!notificationWarning && requesterId && providerId) {
    const recipientId = resolveNotificationRecipient(
      senderId,
      requesterId,
      providerId,
    );

    if (process.env.NODE_ENV === "development") {
      console.info("[sendBookingMessage] notification recipient lookup", {
        senderProfileId: senderId,
        requester_profile_id: requesterId,
        provider_profile_id: providerId,
        recipientProfileId: recipientId,
      });
    }

    if (!recipientId || normPid(recipientId) === normPid(senderId)) {
      notificationWarning =
        "Message sent, but we couldn't determine who to notify for this booking.";
      console.warn("[sendBookingMessage] could not resolve notification recipient", {
        bookingId,
        senderProfileId: senderId,
        requester_profile_id: requesterId,
        provider_profile_id: providerId,
        recipientProfileId: recipientId,
      });
    } else {
      const notifResult = await insertBookingParticipantNotification(supabase, {
        recipientProfileId: recipientId,
        actorProfileId: senderId,
        bookingRequestId: bookingId,
        type: "new_booking_message",
        title: "New booking message",
        body: `${sender_name} sent you a message about this booking.`,
      });
      if (!notifResult.ok) {
        console.error(
          "[sendBookingMessage] notification insert failed:",
          notifResult.error,
          {
            bookingId,
            senderProfileId: senderId,
            recipientProfileId: recipientId,
          },
        );
        notificationWarning =
          "Message sent, but the notification couldn't be saved. Check notifications INSERT RLS in Supabase (see supabase/policies/notifications_insert_rls.sql).";
      }
    }
  } else if (!notificationWarning) {
    notificationWarning =
      "Message sent, but this booking is missing student or provider ids for notifications.";
    console.warn("[sendBookingMessage] booking missing requester or provider id", {
      bookingId,
      requesterId,
      providerId,
    });
  }

  revalidatePath("/my-requests");
  revalidatePath("/my-services");
  return notificationWarning
    ? { ok: true, notificationWarning }
    : { ok: true };
}
