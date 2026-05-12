export const SERVICE_CATEGORIES = [
  "Tutoring",
  "Design",
  "Photography",
  "Moving help",
  "Tech support",
  "Laundry help",
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const ALL_SERVICE_CATEGORIES: ServiceCategory[] = [...SERVICE_CATEGORIES];

/** Short labels for compact chips on small screens (optional). */
export const categoryChipLabel: Record<ServiceCategory, string> = {
  Tutoring: "Tutoring",
  Design: "Design",
  Photography: "Photo",
  "Moving help": "Moving",
  "Tech support": "Tech",
  "Laundry help": "Laundry",
};
