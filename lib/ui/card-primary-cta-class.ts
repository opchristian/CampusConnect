/**
 * Default card CTA: “View details” / “Message seller”
 * (zinc bar, 44px min height for touch, visible focus).
 */
const CARD_CTA_BODY =
  "inline-flex h-11 min-h-[2.75rem] w-full items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 dark:ring-offset-zinc-950";

export const cardPrimaryCtaFlushClass = CARD_CTA_BODY;

export const cardPrimaryCtaClass = `mt-5 ${CARD_CTA_BODY}`;
