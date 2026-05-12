export const NOTIFICATIONS_INBOX_INVALIDATE_EVENT =
  "campusconnect:notifications-inbox-invalidate" as const;

/** Call after actions that may change the signed-in user's notification inbox. */
export function dispatchNotificationsInboxInvalidate(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(NOTIFICATIONS_INBOX_INVALIDATE_EVENT));
}
