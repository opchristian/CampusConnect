/**
 * Deep-link into My Requests (students) or My Services (providers). Message notifications
 * scroll to the `#booking-thread-…` anchor on those pages.
 */
export function resolveNotificationHref(args: {
  recipientProfileId: string;
  bookingRequesterProfileId: string;
  bookingRequestId: string;
  type: string;
}): string {
  const base =
    args.recipientProfileId === args.bookingRequesterProfileId
      ? "/my-requests"
      : "/my-services";
  const isThreadNotification =
    args.type === "booking_message" || args.type === "new_booking_message";
  const anchor = isThreadNotification
    ? `booking-thread-${args.bookingRequestId}`
    : `booking-${args.bookingRequestId}`;
  return `${base}#${anchor}`;
}

/** Deep-link to My Essential Requests (seller + buyer summaries). */
export function resolveEssentialsNotificationHref(
  essentialsRequestId: string,
): string {
  const id = essentialsRequestId.trim();
  const safe = encodeURIComponent(id);
  return `/essentials/requests#essential-request-${safe}`;
}
