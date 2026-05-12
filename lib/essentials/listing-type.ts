import type { EssentialsListingType } from "./types";

export const ESSENTIALS_LISTING_TYPES = [
  "For Sale",
  "For Rent",
  "Free",
] as EssentialsListingType[];

/** Normalize DB / form values (quotes, casing, NFKC, “for_sale”, Postgres enum labels, etc.). */
export function mapListingTypeFromDb(raw: unknown): EssentialsListingType {
  const s =
    raw == null
      ? ""
      : String(raw)
          .normalize("NFKC")
          .replace(/^['"]+|['"]+$/g, "")
          .trim();
  if (!s) return "For Sale";

  const compact = s.toLowerCase().replace(/_/g, " ").replace(/\s+/g, " ").trim();
  if (compact === "free" || compact === "for free") return "Free";
  if (compact === "for rent") return "For Rent";
  if (compact === "for sale") return "For Sale";

  if (s === "For Sale" || s === "For Rent" || s === "Free") return s;

  return "For Sale";
}

export function normalizeListingTypeInput(raw: unknown): EssentialsListingType | null {
  if (raw === undefined || raw === null) return null;

  const t = String(raw)
    .normalize("NFKC")
    .replace(/^['"]+|['"]+$/g, "")
    .trim();
  if (!t) return null;

  const compact = t.toLowerCase().replace(/_/g, " ").replace(/\s+/g, " ").trim();
  if (compact === "free" || compact === "for free") return "Free";
  if (compact === "for rent") return "For Rent";
  if (compact === "for sale") return "For Sale";

  if (t === "For Sale" || t === "For Rent" || t === "Free") return t;

  return null;
}
