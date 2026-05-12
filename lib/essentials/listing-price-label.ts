import type { EssentialsListingType } from "./types";

function formatUsd(amount: number): string {
  if (!Number.isFinite(amount)) return "";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Sale/rent price line for cards. Free listings use an empty string — UI shows “Free” from
 * `listingType`, not a currency amount.
 */
export function essentialsPriceDisplay(
  listingType: EssentialsListingType,
  priceAmount: number,
): string {
  if (listingType === "Free") {
    return "";
  }
  if (!Number.isFinite(priceAmount) || priceAmount <= 0) {
    return "";
  }
  if (listingType === "For Rent") {
    return `${formatUsd(priceAmount)}/day`;
  }
  return formatUsd(priceAmount);
}
