import type { EssentialsKind, EssentialsListing } from "./types";

export type EssentialsFilters = {
  query: string;
  kind: EssentialsKind | "all";
};

export function filterEssentialsListings(
  listings: EssentialsListing[],
  filters: EssentialsFilters,
): EssentialsListing[] {
  const q = filters.query.trim().toLowerCase();
  const k = filters.kind;

  return listings.filter((item) => {
    if (k !== "all" && item.itemType !== k) {
      return false;
    }
    if (!q) {
      return true;
    }
    const blob = [
      item.title,
      item.courseCode,
      item.sellerDisplayName,
      item.condition,
      item.campusZone,
      item.itemType,
      item.listingType,
      item.priceLabel,
    ]
      .join(" ")
      .toLowerCase();
    return blob.includes(q);
  });
}
