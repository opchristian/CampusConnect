/** Shown only when `essentials.campus_zone` is null/blank (still one source — the row column). */
export const ESSENTIALS_PICKUP_NONE =
  "Pickup zone not listed — arrange on campus";

/**
 * Labels pickup from **`public.essentials.campus_zone`** only (`item.campusZone` after map).
 */
export function essentialsPickupLineFromRow(campusZone: string): string {
  const z = campusZone.trim();
  return z ? `Pickup: ${z}` : ESSENTIALS_PICKUP_NONE;
}
