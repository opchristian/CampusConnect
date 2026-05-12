import type { EssentialsKind } from "./types";

/** Normalize DB / form values (quotes, casing, NFKC, underscores, etc.). */
export function mapItemTypeFromDb(raw: unknown): EssentialsKind | null {
  const s =
    raw == null
      ? ""
      : String(raw)
          .normalize("NFKC")
          .replace(/[\u200B-\u200D\uFEFF]/g, "")
          .replace(/^['"]+|['"]+$/g, "")
          .trim();
  if (!s) return null;

  const compact = s.toLowerCase().replace(/_/g, " ").replace(/\s+/g, " ").trim();
  if (compact === "textbook") return "Textbook";
  if (compact === "calculator") return "Calculator";
  if (compact === "other") return "Other";

  if (s === "Textbook" || s === "Calculator" || s === "Other") return s;

  return null;
}
