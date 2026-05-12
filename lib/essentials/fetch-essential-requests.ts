import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  EssentialsRequestStatus,
  MappedEssentialRequest,
} from "@/lib/essentials/essential-request-types";

const TABLE = "essentials_requests";

const STATUSES = new Set<string>([
  "pending",
  "accepted",
  "declined",
  "completed",
  "cancelled",
]);

function trimStr(v: unknown): string {
  if (v == null) return "";
  return String(v).trim();
}

function mapStatus(v: unknown): EssentialsRequestStatus {
  const s = trimStr(v);
  if (STATUSES.has(s)) return s as EssentialsRequestStatus;
  return "pending";
}

function essentialsTitle(obj: unknown): string {
  if (obj == null) return "";
  const head =
    Array.isArray(obj) && obj.length > 0 && typeof obj[0] === "object"
      ? (obj[0] as { title?: unknown })
      : typeof obj === "object" && !Array.isArray(obj)
        ? (obj as { title?: unknown })
        : null;
  return trimStr(head?.title ?? "");
}

async function loadProfileNamesOptional(
  supabase: SupabaseClient,
  ids: string[],
): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return names;

  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", unique);
    if (error || data == null) return names;
    for (const row of Array.isArray(data) ? data : []) {
      const id = trimStr((row as { id?: unknown }).id);
      const fn = (row as { full_name?: unknown }).full_name;
      const nm = typeof fn === "string" && fn.trim() ? fn.trim() : "";
      if (id && nm) names.set(id, nm);
    }
  } catch {
    /* RLS/network */
  }
  return names;
}

type Row = {
  id?: unknown;
  essential_id?: unknown;
  requester_id?: unknown;
  seller_id?: unknown;
  status?: unknown;
  message?: unknown;
  created_at?: unknown;
  essentials?: unknown;
};

function mapRows(
  rows: Row[],
  names: Map<string, string>,
): MappedEssentialRequest[] {
  const out: MappedEssentialRequest[] = [];
  for (const row of rows) {
    const id = trimStr(row.id);
    const essentialId = trimStr(row.essential_id);
    const requesterId = trimStr(row.requester_id);
    const sellerId = trimStr(row.seller_id);
    const essentialTitleRaw = essentialsTitle(row.essentials) || "(Essential)";
    const message = trimStr(row.message);
    const createdAt = trimStr(row.created_at);
    if (!id || !essentialId || !requesterId || !sellerId) continue;
    const requesterDisplayName =
      names.get(requesterId)?.trim() || "Campus student";
    const sellerDisplayName = names.get(sellerId)?.trim() || "Campus student";

    out.push({
      id,
      essentialId,
      essentialTitle: essentialTitleRaw,
      requesterId,
      requesterDisplayName,
      sellerId,
      sellerDisplayName,
      status: mapStatus(row.status),
      message,
      createdAtIso: createdAt || new Date().toISOString(),
    });
  }
  return out;
}

/** Inbound Essentials requests addressed to `sellerProfileId`. */
export async function fetchSellerEssentialsRequests(
  supabase: SupabaseClient,
  sellerProfileId: string,
): Promise<MappedEssentialRequest[]> {
  const sid = sellerProfileId.trim();
  if (!sid) return [];

  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select(
        "id, essential_id, requester_id, seller_id, status, message, created_at, essentials(title)",
      )
      .eq("seller_id", sid)
      .order("created_at", { ascending: false });

    if (error || data == null) {
      console.error("[fetchSellerEssentialsRequests]", error?.message);
      return [];
    }

    const rows = Array.isArray(data) ? (data as Row[]) : [];
    const requesterIds = rows.map((r) => trimStr(r.requester_id)).filter(Boolean);
    const names = await loadProfileNamesOptional(supabase, requesterIds.concat([sid]));

    return mapRows(rows, names);
  } catch {
    return [];
  }
}

/** Single query for inbox page: rows where viewer is seller OR requester, then partitioned. */
export async function fetchEssentialsRequestsForViewer(
  supabase: SupabaseClient,
  viewerProfileId: string,
): Promise<{
  asSeller: MappedEssentialRequest[];
  asRequester: MappedEssentialRequest[];
}> {
  const vid = viewerProfileId.trim();
  if (!vid) return { asSeller: [], asRequester: [] };

  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select(
        "id, essential_id, requester_id, seller_id, status, message, created_at, essentials(title)",
      )
      .or(`seller_id.eq.${vid},requester_id.eq.${vid}`)
      .order("created_at", { ascending: false });

    if (error || data == null) {
      console.error("[fetchEssentialsRequestsForViewer]", error?.message);
      return { asSeller: [], asRequester: [] };
    }

    const rows = Array.isArray(data) ? (data as Row[]) : [];
    const ids = new Set<string>();
    for (const r of rows) {
      const req = trimStr(r.requester_id);
      const sel = trimStr(r.seller_id);
      if (req) ids.add(req);
      if (sel) ids.add(sel);
    }
    ids.add(vid);
    const names = await loadProfileNamesOptional(supabase, [...ids]);

    const mapped = mapRows(rows, names);
    const asSeller = mapped.filter((r) => r.sellerId === vid);
    const asRequester = mapped.filter((r) => r.requesterId === vid);
    return { asSeller, asRequester };
  } catch {
    return { asSeller: [], asRequester: [] };
  }
}

/** Essentials requests initiated by `requesterProfileId`. */
export async function fetchRequesterEssentialsRequests(
  supabase: SupabaseClient,
  requesterProfileId: string,
): Promise<MappedEssentialRequest[]> {
  const rid = requesterProfileId.trim();
  if (!rid) return [];

  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select(
        "id, essential_id, requester_id, seller_id, status, message, created_at, essentials(title)",
      )
      .eq("requester_id", rid)
      .order("created_at", { ascending: false });

    if (error || data == null) {
      console.error("[fetchRequesterEssentialsRequests]", error?.message);
      return [];
    }

    const rows = Array.isArray(data) ? (data as Row[]) : [];
    const sellerIds = rows.map((r) => trimStr(r.seller_id)).filter(Boolean);
    const names = await loadProfileNamesOptional(supabase, sellerIds.concat([rid]));

    return mapRows(rows, names);
  } catch {
    return [];
  }
}
