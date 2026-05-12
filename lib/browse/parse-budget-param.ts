/** `budget=1` in the URL enables “budget-friendly picks” on browse. */
export function parseBudgetParam(
  v: string | null | undefined,
): boolean {
  return v === "1" || v === "true" || v === "yes";
}
