/** Serialized row for UI + server-action responses (student “My Requests” view). */
export type StudentBookingRequestView = {
  id: string;
  /** `booking_requests.provider_profile_id` — stored on reviews row. */
  providerProfileId: string;
  /** `booking_requests.requester_profile_id` — matches signed-in profile when booked logged-in. */
  requesterProfileId: string;
  serviceListingId: string;
  serviceTitle: string;
  providerName: string;
  requesterName: string;
  requesterEmail: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
  status: string;
  createdAtDisplay: string;
  /** Server-known: `reviews` row exists for this `booking_request_id`. */
  hasExistingReview: boolean;
};
