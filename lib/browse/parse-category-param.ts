import { ALL_SERVICE_CATEGORIES, type ServiceCategory } from "./categories";

/**
 * Validates `?category=` from the URL against known service categories.
 * Malformed or unknown values fall back to `"all"`.
 */
export function parseCategorySearchParam(
  raw: string | string[] | undefined,
): ServiceCategory | "all" {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) {
    return "all";
  }
  try {
    const decoded = decodeURIComponent(value.trim());
    if (ALL_SERVICE_CATEGORIES.includes(decoded as ServiceCategory)) {
      return decoded as ServiceCategory;
    }
  } catch {
    /* ignore invalid encoding */
  }
  return "all";
}
