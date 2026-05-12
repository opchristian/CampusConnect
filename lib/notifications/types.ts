/** Matches `public.notifications.type` values used by CampusConnect. */
export type NotificationType =
  | "booking_request_received"
  | "booking_accepted"
  | "booking_declined"
  | "completion_requested"
  | "booking_completed"
  | "review_received"
  | "booking_message"
  | "new_booking_message"
  /** Single type for Essentials item requests — variant is conveyed in title/body. */
  | "essential_request"
  /** @deprecated Prefer `essential_request`; still accepted when loading older rows */
  | "essentials_request_received"
  | "essentials_request_accepted"
  | "essentials_request_declined";

export type HeaderNotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  href: string;
};
