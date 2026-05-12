/** `profile=1` → show only listings whose provider has a CampusConnect profile page. */
export function parseProfileParam(v: string | null | undefined): boolean {
  return v === "1" || v === "true" || v === "yes";
}
