/** Stored in DB `public.essentials.item_type` — exact casing required. */
export type EssentialsKind = "Textbook" | "Calculator" | "Other";

/** Stored in DB `public.essentials.listing_type`; existing rows default to For Sale. */
export type EssentialsListingType = "For Sale" | "For Rent" | "Free";

/** Row shaped for Essentials browse + management UI (from `essentials` + profile). */
export type EssentialsListing = {
  id: string;
  /** From Supabase `public.essentials.item_type` (Textbook | Calculator | Other). */
  itemType: EssentialsKind;
  /** From `listing_type`; mapped for TypeScript/UI. */
  listingType: EssentialsListingType;
  title: string;
  courseCode: string;
  condition: string;
  /**
   * Human-readable price: sale total or rent (`…/day`). Empty when `listingType === "Free"`.
   */
  priceLabel: string;
  priceAmount: number;
  campusZone: string;
  sellerId: string;
  sellerDisplayName: string;
  isAvailable: boolean;
  createdAtIso: string;
};
