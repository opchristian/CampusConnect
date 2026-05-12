"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  requestBookingCompletionFromProvider,
  setBookingRequestStatus,
} from "@/app/my-services/actions";

type IncomingBookingRequestActionsProps = {
  requestId: string;
  /** Normalized server string (case-insensitive matching for branching). */
  status: string;
};

/**
 * Provider-side booking controls + two-sided completion:
 * - `pending` → Accept | Decline (`accepted` | `declined`).
 * - `accepted` → “Mark completed” → `completion_requested` (student must still confirm).
 * - `completion_requested` → read-only until student sets `completed`.
 * Server filters every update by `provider_profile_id` = signed-in user id.
 */
export function IncomingBookingRequestActions({
  requestId,
  status,
}: IncomingBookingRequestActionsProps) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const normalized = status.trim().toLowerCase();
  const isPending = normalized === "pending";
  const isAccepted = normalized === "accepted";
  const isDeclined = normalized === "declined";
  const isCompletionRequested = normalized === "completion_requested";
  const isCompleted = normalized === "completed";

  function onDecide(next: "accepted" | "declined") {
    setErrorMessage(null);
    startTransition(async () => {
      const result = await setBookingRequestStatus(requestId, next);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      router.refresh();
    });
  }

  function onMarkCompletionRequested() {
    setErrorMessage(null);
    startTransition(async () => {
      const result = await requestBookingCompletionFromProvider(requestId);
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
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => onDecide("accepted")}
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Accept
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onDecide("declined")}
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border border-zinc-600 bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-100 shadow-sm transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Decline
          </button>
        </div>
        {busy ? (
          <p className="mt-2 text-xs text-zinc-500" aria-live="polite">
            Updating…
          </p>
        ) : null}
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

  if (isAccepted) {
    return (
      <div className="mt-4 border-t border-zinc-800 pt-4">
        <p className="text-sm font-medium text-zinc-200">
          Accepted — you confirmed this booking request.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onMarkCompletionRequested}
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Updating…" : "Mark completed"}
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

  if (isCompletionRequested) {
    return (
      <div className="mt-4 border-t border-zinc-800 pt-4">
        <p className="text-sm font-medium text-sky-100">
          Waiting for student confirmation — they must confirm completion in My Requests before this
          booking is fully closed.
        </p>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="mt-4 border-t border-zinc-800 pt-4">
        <p className="text-sm font-medium text-teal-100">
          Completed — the student confirmed this service was finished.
        </p>
      </div>
    );
  }

  if (isDeclined) {
    return (
      <div className="mt-4 border-t border-zinc-800 pt-4">
        <p className="text-sm font-medium text-zinc-200">
          Declined — this request was turned down.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4 border-t border-zinc-800 pt-4">
      <p className="text-sm font-medium text-zinc-200">
        Resolved — status: {status}
      </p>
    </div>
  );
}
