/**
 * Deterministic date/time for SSR + browser hydration (fixed locale + timezone).
 * Avoids `toLocaleString(undefined, …)` / default locale mismatches between Node and the client.
 */
export function formatStableDateTime(iso: string): string {
  const t = typeof iso === "string" ? iso.trim() : "";
  if (!t) return "";
  const d = new Date(t);
  if (Number.isNaN(d.getTime())) return t;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "America/New_York",
  }).format(d);
}
