export type EssentialsRequestStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "completed"
  | "cancelled";

export type MappedEssentialRequest = {
  id: string;
  essentialId: string;
  essentialTitle: string;
  requesterId: string;
  requesterDisplayName: string;
  sellerId: string;
  sellerDisplayName: string;
  status: EssentialsRequestStatus;
  message: string;
  createdAtIso: string;
};
