"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { confirmBookingCompletedByStudent } from "@/app/my-requests/actions";

type StudentBookingRequestActionsProps = {
  requestId: string;
  status: string;
};

/**
 * Student-side status messaging + final confirmation in the two-sided completion flow.
 * Only `completion_requested` exposes an action; the server allows `completed` only when
 * `requester_profile_id` matches the signed-in user.
 */
export function StudentBookingRequestActions({
  requestId,
  status,
}: StudentBookingRequestActionsProps) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const normalized = status.trim().toLowerCase();
  const isPending = normalized === "pending";
  const isAccepted = normalized === "accepted";
  const isDeclined = normalized === "declined";
  const isCompletionRequested = normalized === "completion_requested";
  const isCompleted = normalized === "completed";

  function onConfirmCompleted() {
    setErrorMessage(null);
    startTransition(async () => {
      const result = await confirmBookingCompletedByStudent(requestId);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      router.refresh();
    });
  }

  if (isPending) {
    return (
      <div className="mt-4 border-t border-zinc-800 pt-4">
        <p className="text-sm font-medium text-zinc-300">Pending — waiting for the provider.</p>
      </div>
    );
  }

  if (isAccepted) {
    return (
      <div className="mt-4 border-t border-zinc-800 pt-4">
        <p className="text-sm font-medium text-emerald-100">Accepted — the provider confirmed this booking.</p>
      </div>
    );
  }

  if (isCompletionRequested) {
    return (
      <div className="mt-4 border-t border-zinc-800 pt-4">
        <p className="text-sm leading-relaxed text-sky-100">
          Provider marked this service as completed. Please confirm if the service was completed.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onConfirmCompleted}
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Updating…" : "Confirm completed"}
          </button>
        </div>
        {errorMessage ? (
          <p
            role="alert"
            className="mt-2 text-xs leading-relaxed text-red-600 dark:text-red-300"
          >
            {errorMessage}
          </p>
        ) : null}
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="mt-4 border-t border-zinc-800 pt-4">
        <p className="text-sm font-medium text-teal-100">
          Completed — you confirmed this booking is done.
        </p>
      </div>
    );
  }

  if (isDeclined) {
    return (
      <div className="mt-4 border-t border-zinc-800 pt-4">
        <p className="text-sm font-medium text-rose-100">Declined — this request was not accepted.</p>
      </div>
    );
  }

  return (
    <div className="mt-4 border-t border-zinc-800 pt-4">
      <p className="text-sm font-medium text-zinc-300">Status: {status}</p>
    </div>
  );
}
