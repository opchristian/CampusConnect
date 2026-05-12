import Link from "next/link";
import { BookingThreadSection } from "@/components/booking-thread-section";
import { StudentBookingRequestActions } from "@/components/student-booking-request-actions";
import { StudentBookingReviewSection } from "@/components/student-booking-review-section";
import type { BookingMessageView } from "@/lib/booking-messages/types";
import type { StudentBookingRequestView } from "@/lib/my-requests/types";

type StudentBookingRequestCardProps = {
  request: StudentBookingRequestView;
  messages: BookingMessageView[];
};

/** Student dashboard card; footer actions handle two-sided completion (`completion_requested` → student confirms). */
export function StudentBookingRequestCard({
  request,
  messages,
}: StudentBookingRequestCardProps) {
  const statusKey = (request.status ?? "").trim().toLowerCase();
  const pending = statusKey === "pending";
  const accepted = statusKey === "accepted";
  const declined = statusKey === "declined";
  const completionRequested = statusKey === "completion_requested";
  const completed = statusKey === "completed";

  const statusBadgeClass = pending
    ? "rounded-full bg-amber-950/70 px-2.5 py-0.5 text-xs font-semibold text-amber-100"
    : accepted
      ? "rounded-full bg-emerald-950/70 px-2.5 py-0.5 text-xs font-semibold text-emerald-100"
      : completionRequested
        ? "rounded-full bg-sky-950/70 px-2.5 py-0.5 text-xs font-semibold text-sky-100"
        : completed
          ? "rounded-full bg-teal-950/75 px-2.5 py-0.5 text-xs font-semibold text-teal-100"
          : declined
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

      <h2 className="mt-3 text-base font-semibold text-white">{request.providerName}</h2>
      <p className="mt-1 text-xs text-zinc-500">Provider</p>

      <dl className="mt-4 space-y-2 text-sm text-zinc-400">
        <div className="flex flex-wrap gap-x-2 gap-y-1">
          <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Your email
          </dt>
          <dd className="break-all text-zinc-200">{request.requesterEmail}</dd>
        </div>
        <div className="flex flex-wrap gap-x-2 gap-y-1">
          <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Your name
          </dt>
          <dd className="text-zinc-200">{request.requesterName}</dd>
        </div>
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
        <div className="flex flex-wrap items-center gap-x-2 pt-2 text-xs text-zinc-500">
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

      <StudentBookingRequestActions requestId={request.id} status={request.status} />

      <BookingThreadSection
        bookingRequestId={request.id}
        viewerProfileId={request.requesterProfileId}
        requesterProfileId={request.requesterProfileId}
        providerProfileId={request.providerProfileId}
        messages={messages}
      />

      {completed ? <StudentBookingReviewSection request={request} /> : null}
    </article>
  );
}
