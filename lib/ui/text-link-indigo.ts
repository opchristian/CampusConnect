/** Inline “back” / footer style links (indigo) — one source for focus + hover. */
export const textLinkIndigo =
  "font-semibold text-indigo-600 transition hover:text-indigo-500 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-offset-2 dark:text-indigo-400 dark:ring-offset-zinc-950 dark:hover:text-indigo-300";

export const textLinkIndigoSm = `inline-flex items-center gap-1.5 text-sm ${textLinkIndigo}`;

/** “View all →”, footers, inline next-sentence links */
export const textLinkIndigoInlineSm = `text-sm ${textLinkIndigo}`;
