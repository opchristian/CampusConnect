import type { EssentialsKind } from "./types";

/** Lowercase slug for `?type=` URLs (homepage links remain stable). */
export const ESSENTIALS_KIND_URL_SLUG: Record<EssentialsKind, string> = {
  Textbook: "textbook",
  Calculator: "calculator",
  Other: "other",
};

/** URL slug → DB `item_type`. */
export function parseEssentialsTypeParam(
  v: string | null | undefined,
): EssentialsKind | "all" {
  if (!v?.trim()) return "all";

  const t = v.trim();
  const lc = t.toLowerCase();

  switch (lc) {
    case "textbook":
      return "Textbook";
    case "calculator":
      return "Calculator";
    case "other":
      return "Other";
    default: {
      if (t === "Textbook" || t === "Calculator" || t === "Other") {
        return t as EssentialsKind;
      }
      return "all";
    }
  }
}

export function essentialsKindUrlSlug(kind: EssentialsKind): string {
  return ESSENTIALS_KIND_URL_SLUG[kind];
}
