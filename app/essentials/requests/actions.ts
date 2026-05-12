"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ESSENTIALS_DEFAULT_REQUEST_COPY } from "@/lib/essentials/default-request-copy";
import {
  essentialRequestAcceptedBody,
  essentialRequestDeclinedBody,
  essentialRequestReceivedBody,
} from "@/lib/essentials/essential-notification-copy";
import { insertEssentialsParticipantNotification } from "@/lib/notifications/insert-essentials-notification";
import { getSupabaseServer } from "@/lib/supabase/server";

const REQUESTS_TABLE = "essentials_requests";

export type EssentialsRequestActionErr = { ok: false; error: string };
export type EssentialsRequestOk = { ok: true };

async function loadEssentialTitleForNotify(
  supabase: SupabaseClient,
  essentialId: string,
): Promise<string> {
  try {
    const { data } = await supabase
      .from("essentials")
      .select("title")
      .eq("id", essentialId.trim())
      .maybeSingle();
    const t =
      typeof (data as { title?: unknown } | null)?.title === "string"
        ? ((data as { title: string }).title as string).trim()
        : "";
    return t;
  } catch {
    return "";
  }
}

async function loadRequestNotifyContext(
  supabase: SupabaseClient,
  requestId: string,
  sellerActorId: string,
): Promise<{ requesterId: string; title: string } | null> {
  const { data, error } = await supabase
    .from(REQUESTS_TABLE)
    .select("requester_id, seller_id, essentials(title)")
    .eq("id", requestId)
    .maybeSingle();

  if (error || data == null) return null;

  type Row = {
    requester_id?: unknown;
    seller_id?: unknown;
    essentials?: unknown;
  };
  const row = data as Row;
  const sellerIdDb =
    typeof row.seller_id === "string" ? row.seller_id.trim() : "";
  if (!sellerIdDb || sellerIdDb !== sellerActorId) return null;
  const requesterId =
    typeof row.requester_id === "string" ? row.requester_id.trim() : "";
  if (!requesterId) return null;
  let title = "";
  const ess = row.essentials;
  if (Array.isArray(ess) && ess.length > 0) {
    const t = (ess[0] as { title?: unknown })?.title;
    title = typeof t === "string" ? t.trim() : "";
  } else if (ess && typeof ess === "object" && !Array.isArray(ess)) {
    const t = (ess as { title?: unknown }).title;
    title = typeof t === "string" ? t.trim() : "";
  }

  return { requesterId, title };
}

export async function submitEssentialsRequest(input: {
  essentialId: string;
  sellerId: string;
  message?: string;
}): Promise<EssentialsRequestOk | EssentialsRequestActionErr> {
  const essentialId = input.essentialId.trim();
  const sellerId = input.sellerId.trim();
  const message =
    typeof input.message === "string" && input.message.trim()
      ? input.message.trim().slice(0, 4000)
      : ESSENTIALS_DEFAULT_REQUEST_COPY.slice(0, 4000);

  if (!essentialId || !sellerId) {
    return { ok: false, error: "Missing item or seller." };
  }

  const supabase = await getSupabaseServer();
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();

  if (userErr || !user?.id?.trim()) {
    return { ok: false, error: "Please sign in to request an item." };
  }

  const requesterId = user.id.trim();

  const { data, error } = await supabase
    .from(REQUESTS_TABLE)
    .insert({
      essential_id: essentialId,
      requester_id: requesterId,
      seller_id: sellerId,
      status: "pending",
      message,
    })
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "You already requested this item.",
      };
    }
    console.error("[submitEssentialsRequest]", error.message, error.code);
    return { ok: false, error: error.message || "Could not send request." };
  }

  const requestRowId =
    typeof (data as { id?: unknown } | null)?.id === "string"
      ? ((data as { id: string }).id as string).trim()
      : "";
  if (requestRowId) {
    const titleLine = await loadEssentialTitleForNotify(supabase, essentialId);

    await insertEssentialsParticipantNotification(supabase, {
      recipientProfileId: sellerId,
      actorProfileId: requesterId,
      essentialsRequestId: requestRowId,
      type: "essential_request",
      title: "Essential request",
      body: essentialRequestReceivedBody(titleLine),
    });
  }

  revalidatePath("/essentials");
  revalidatePath("/essentials/requests");
  return { ok: true };
}

export async function acceptEssentialsRequest(
  requestId: string,
): Promise<EssentialsRequestOk | EssentialsRequestActionErr> {
  const rid = requestId.trim();
  if (!rid) return { ok: false, error: "Missing request." };

  const supabase = await getSupabaseServer();
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();
  if (userErr || !user?.id?.trim()) {
    return { ok: false, error: "Please sign in." };
  }
  const sellerId = user.id.trim();

  const { data, error } = await supabase
    .from(REQUESTS_TABLE)
    .update({ status: "accepted" })
    .eq("id", rid)
    .eq("seller_id", sellerId)
    .eq("status", "pending")
    .select("id");

  if (error) {
    console.error("[acceptEssentialsRequest]", error.message);
    return { ok: false, error: error.message || "Could not accept." };
  }

  const n = Array.isArray(data) ? data.length : 0;
  if (!n) {
    return {
      ok: false,
      error:
        "This request couldn’t be accepted (already updated or no longer yours to manage).",
    };
  }

  const ctx = await loadRequestNotifyContext(supabase, rid, sellerId);
  if (ctx) {
    await insertEssentialsParticipantNotification(supabase, {
      recipientProfileId: ctx.requesterId,
      actorProfileId: sellerId,
      essentialsRequestId: rid,
      type: "essential_request",
      title: "Request accepted",
      body: essentialRequestAcceptedBody(ctx.title),
    });
  }

  revalidatePath("/essentials");
  revalidatePath("/essentials/requests");
  return { ok: true };
}

export async function declineEssentialsRequest(
  requestId: string,
): Promise<EssentialsRequestOk | EssentialsRequestActionErr> {
  const rid = requestId.trim();
  if (!rid) return { ok: false, error: "Missing request." };

  const supabase = await getSupabaseServer();
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();
  if (userErr || !user?.id?.trim()) {
    return { ok: false, error: "Please sign in." };
  }
  const sellerId = user.id.trim();

  const { data, error } = await supabase
    .from(REQUESTS_TABLE)
    .update({ status: "declined" })
    .eq("id", rid)
    .eq("seller_id", sellerId)
    .eq("status", "pending")
    .select("id");

  if (error) {
    console.error("[declineEssentialsRequest]", error.message);
    return { ok: false, error: error.message || "Could not decline." };
  }

  const n = Array.isArray(data) ? data.length : 0;
  if (!n) {
    return {
      ok: false,
      error:
        "This request couldn’t be declined (already updated or no longer yours to manage).",
    };
  }

  const ctx = await loadRequestNotifyContext(supabase, rid, sellerId);
  if (ctx) {
    await insertEssentialsParticipantNotification(supabase, {
      recipientProfileId: ctx.requesterId,
      actorProfileId: sellerId,
      essentialsRequestId: rid,
      type: "essential_request",
      title: "Request declined",
      body: essentialRequestDeclinedBody(ctx.title),
    });
  }

  revalidatePath("/essentials");
  revalidatePath("/essentials/requests");
  return { ok: true };
}

export async function markEssentialsRequestCompletedAction(
  requestId: string,
): Promise<EssentialsRequestOk | EssentialsRequestActionErr> {
  const rid = requestId.trim();
  if (!rid) return { ok: false, error: "Missing request." };

  const supabase = await getSupabaseServer();
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();
  if (userErr || !user?.id?.trim()) {
    return { ok: false, error: "Please sign in." };
  }
  const sellerId = user.id.trim();

  const { data, error } = await supabase
    .from(REQUESTS_TABLE)
    .update({ status: "completed" })
    .eq("id", rid)
    .eq("seller_id", sellerId)
    .eq("status", "accepted")
    .select("id");

  if (error) {
    console.error("[markEssentialsRequestCompletedAction]", error.message);
    return { ok: false, error: error.message || "Could not update status." };
  }

  const n = Array.isArray(data) ? data.length : 0;
  if (!n) {
    return {
      ok: false,
      error: "Nothing to complete — only sellers can finish accepted requests.",
    };
  }

  revalidatePath("/essentials");
  revalidatePath("/essentials/requests");
  return { ok: true };
}
