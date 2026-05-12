export type SiteHeaderNavId = "browse" | "essentials" | "how";

export const PRIMARY_HEADER_NAV: {
  id: SiteHeaderNavId;
  label: string;
  href: string;
}[] = [
  { id: "browse", label: "Browse", href: "/browse" },
  { id: "essentials", label: "Essentials", href: "/essentials" },
  { id: "how", label: "How it works", href: "/#how-it-works" },
];
