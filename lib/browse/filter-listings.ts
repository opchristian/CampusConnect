import type { ServiceCategory } from "./categories";
import type { ServiceListing } from "./types";
import { getProviderIdByName } from "@/lib/provider/mock-providers";

export type ListingFilters = {
  query: string;
  category: ServiceCategory | "all";
  /** When true, only listings with a `peerPriceTag` (budget-friendly picks). */
  budgetOnly: boolean;
  /** When true, only providers with a public profile page. */
  profileOnly: boolean;
};

export function filterServiceListings(
  listings: ServiceListing[],
  filters: ListingFilters,
): ServiceListing[] {
  const q = filters.query.trim().toLowerCase();
  const cat = filters.category;

  return listings.filter((listing) => {
    if (cat !== "all" && listing.category !== cat) {
      return false;
    }
    if (filters.budgetOnly && !listing.peerPriceTag) {
      return false;
    }
    if (filters.profileOnly) {
      const hasProfile =
        (listing.providerProfileId != null &&
          listing.providerProfileId !== "") ||
        getProviderIdByName(listing.provider) != null;
      if (!hasProfile) return false;
    }
    if (!q) {
      return true;
    }
    const blob = [
      listing.title,
      listing.provider,
      listing.category,
      listing.tag,
      listing.availability,
      listing.summary,
      listing.campusZone ?? "",
      listing.peerPriceTag ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return blob.includes(q);
  });
}
