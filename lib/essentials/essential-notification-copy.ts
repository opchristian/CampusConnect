/**
 * Sentence snippets for Essentials `notifications.type = essential_request`.
 * Mirrors phrasing requested in product copy (“Someone requested your TI‑84 Plus.”).
 */
export function essentialsItemPhraseForNotice(titleRaw: string): string {
  const t = titleRaw.normalize("NFKC").trim();
  if (!t) return "this item";
  return t.length > 72 ? `${t.slice(0, 69)}…` : t;
}

export function essentialRequestReceivedBody(titleRaw: string): string {
  return `Someone requested your ${essentialsItemPhraseForNotice(titleRaw)}.`;
}

export function essentialRequestAcceptedBody(titleRaw: string): string {
  return `Your request for ${essentialsItemPhraseForNotice(titleRaw)} was accepted.`;
}

export function essentialRequestDeclinedBody(titleRaw: string): string {
  return `Your request for ${essentialsItemPhraseForNotice(titleRaw)} was declined.`;
}
