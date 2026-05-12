import Link from "next/link";
import { BookingThreadSection } from "@/components/booking-thread-section";
import { IncomingBookingRequestActions } from "@/components/incoming-booking-request-actions";
import type { BookingMessageView } from "@/lib/booking-messages/types";
import type { IncomingBookingRequestRow } from "@/lib/my-services/fetch-incoming-booking-requests";

type IncomingBookingRequestCardProps = {
  request: IncomingBookingRequestRow;
  viewerProfileId: string;
  messages: BookingMessageView[];
};

/** Matches My Services / Browse card chrome: zinc borders, indigo accents, dense metadata. */
export function IncomingBookingRequestCard({
  request,
  viewerProfileId,
  messages,
}: IncomingBookingRequestCardProps) {
  const statusKey = (request.status ?? "").trim().toLowerCase();
  const isPending = statusKey === "pending";
  const isAccepted = statusKey === "accepted";
  const isDeclined = statusKey === "declined";
  const isCompletionRequested = statusKey === "completion_requested";
  const isCompleted = statusKey === "completed";

  /** Matches lifecycle: pending → decision → optional completion handshake → terminal states. */
  const statusBadgeClass = isPending
    ? "rounded-full bg-amber-950/70 px-2.5 py-0.5 text-xs font-semibold text-amber-100"
    : isAccepted
      ? "rounded-full bg-emerald-950/70 px-2.5 py-0.5 text-xs font-semibold text-emerald-100"
      : isCompletionRequested
        ? "rounded-full bg-sky-950/70 px-2.5 py-0.5 text-xs font-semibold text-sky-100"
        : isCompleted
          ? "rounded-full bg-teal-950/75 px-2.5 py-0.5 text-xs font-semibold text-teal-100"
          : isDeclined
            ? "rounded-full bg-rose-950/60 px-2.5 py-0.5 text-xs font-semibold text-rose-100"
            : "rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-zinc-200";

  return (
    <article
      id={`booking-${request.id}`}
      className="flex h-full flex-col rounded-2xl border border-zinc-800 bg-zinc-950/50 p-5 shadow-sm scroll-mt-24"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-indigo-950 px-2.5 py-0.5 text-xs font-medium text-indigo-200">
          {request.serviceTitle}
        </span>
        <span className={statusBadgeClass}>{request.status}</span>
      </div>

      <h3 className="mt-3 text-base font-semibold text-white">
        {request.requesterName}
      </h3>
      <p className="mt-0.5 text-sm text-indigo-400">
        <a href={`mailto:${encodeURIComponent(request.requesterEmail)}`} className="hover:underline">
          {request.requesterEmail}
        </a>
      </p>

      <dl className="mt-4 space-y-2 text-sm text-zinc-400">
        <div className="flex flex-wrap gap-x-2 gap-y-1">
          <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Preferred
          </dt>
          <dd className="text-zinc-200">
            {request.preferredDate} · {request.preferredTime}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Message
          </dt>
          <dd className="mt-1 leading-relaxed text-zinc-300">{request.message}</dd>
        </div>
        <div className="flex flex-wrap gap-x-2 pt-2 text-xs text-zinc-500">
          <span>Requested {request.createdAtDisplay}</span>
          {request.serviceListingId ? (
            <>
              <span aria-hidden className="text-zinc-600">
                ·
              </span>
              <Link
                href={`/browse/${request.serviceListingId}`}
                className="font-medium text-indigo-400 hover:underline"
              >
                View listing
              </Link>
            </>
          ) : null}
        </div>
      </dl>

      <IncomingBookingRequestActions
        requestId={request.id}
        status={request.status}
      />

      <BookingThreadSection
        bookingRequestId={request.id}
        viewerProfileId={viewerProfileId}
        requesterProfileId={request.requesterProfileId}
        providerProfileId={request.providerProfileId}
        messages={messages}
      />
    </article>
  );
}
