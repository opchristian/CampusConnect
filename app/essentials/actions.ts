"use server";

import { revalidatePath } from "next/cache";
import type { EssentialsListingType } from "@/lib/essentials/types";
import { mapItemTypeFromDb } from "@/lib/essentials/item-type";
import { normalizeListingTypeInput } from "@/lib/essentials/listing-type";
import { getSupabaseServer } from "@/lib/supabase/server";

const TABLE = "essentials";

export type CreateEssentialListingResult =
  | { ok: true }
  | { ok: false; error: string };

export type SetEssentialAvailabilityResult =
  | { ok: true }
  | { ok: false; error: string };

type CreateInput = {
  /** Client may send either key (camelCase or snake_case). */
  itemType?: string;
  item_type?: string;
  /** Accept either key so server actions / clients never lose the listing type payload. */
  listingType?: string;
  listing_type?: string;
  title: string;
  courseCode: string;
  condition: string;
  price: string;
  campusZone: string;
  isAvailable: boolean;
};

function parsePriceForListing(
  listingType: EssentialsListingType,
  raw: string,
): number | null {
  if (listingType === "Free") {
    return 0;
  }
  const t = raw.trim().replace(/^\$/, "");
  if (!t) return null;
  const n = Number.parseFloat(t);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100) / 100;
}

export async function createEssentialListing(
  input: CreateInput,
): Promise<CreateEssentialListingResult> {
  const itemRaw = input.itemType ?? input.item_type;
  const itemTypeNorm = mapItemTypeFromDb(itemRaw);
  if (!itemTypeNorm) {
    return { ok: false, error: "Choose a valid item type." };
  }

  const listingRaw = input.listingType ?? input.listing_type;
  const listingTypeNorm = normalizeListingTypeInput(listingRaw);
  if (!listingTypeNorm) {
    return {
      ok: false,
      error: "Choose a valid listing type (For Sale, For Rent, or Free).",
    };
  }

  const title = input.title.trim();
  if (!title) return { ok: false, error: "Title is required." };

  const cc = input.courseCode.trim();
  const courseCode = cc ? cc.toUpperCase() : "";

  const condition = input.condition.trim();

  const campusZone = input.campusZone.trim();

  const price =
    listingTypeNorm === "Free"
      ? 0
      : parsePriceForListing(listingTypeNorm, input.price);
  if (price == null) {
    return {
      ok: false,
      error:
        listingTypeNorm === "For Rent"
          ? "Enter a valid daily rental price."
          : "Enter a valid price.",
    };
  }

  const supabase = await getSupabaseServer();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { ok: false, error: "Please sign in before listing an item." };
  }

  const sellerId = user.id.trim();
  if (!sellerId) {
    return { ok: false, error: "Please sign in before listing an item." };
  }

  /** Persisted as `public.essentials.listing_type`; must match DB CHECK constraint exactly. */
  const selectedListingType = listingTypeNorm;

  const { error } = await supabase.from(TABLE).insert({
    item_type: itemTypeNorm,
    listing_type: selectedListingType,
    title,
    course_code: courseCode || null,
    condition: condition || null,
    price,
    seller_id: sellerId,
    campus_zone: campusZone || null,
    is_available: Boolean(input.isAvailable),
  });

  if (error) {
    console.log("[createEssentialListing] insert error (full object):", error);
    return {
      ok: false,
      error: error.message || "Could not save your listing.",
    };
  }

  revalidatePath("/essentials");
  revalidatePath("/essentials/new");
  return { ok: true };
}

export async function setEssentialListingAvailable(params: {
  listingId: string;
  isAvailable: boolean;
}): Promise<SetEssentialAvailabilityResult> {
  const id = params.listingId.trim();
  if (!id) return { ok: false, error: "Missing listing." };

  const supabase = await getSupabaseServer();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user?.id?.trim()) {
    return { ok: false, error: "Please sign in before managing listings." };
  }

  const uid = user.id.trim();

  const { data, error } = await supabase
    .from(TABLE)
    .update({ is_available: params.isAvailable })
    .eq("id", id)
    .eq("seller_id", uid)
    .select("id");

  if (error) {
    console.log("[setEssentialListingAvailable] update error (full object):", error);
    return { ok: false, error: error.message || "Could not update listing." };
  }

  const updated = Array.isArray(data) ? data.length : data ? 1 : 0;
  if (!updated) {
    return { ok: false, error: "Listing not found or you don't own it." };
  }

  revalidatePath("/essentials");
  return { ok: true };
}
