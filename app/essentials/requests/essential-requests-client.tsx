"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  acceptEssentialsRequest,
  declineEssentialsRequest,
  markEssentialsRequestCompletedAction,
} from "@/app/essentials/requests/actions";
import type {
  EssentialsRequestStatus,
  MappedEssentialRequest,
} from "@/lib/essentials/essential-request-types";
import { dispatchNotificationsInboxInvalidate } from "@/lib/notifications/inbox-invalidate-event";
import { textLinkIndigoSm } from "@/lib/ui/text-link-indigo";

function formatRequestDate(dateIso: string): string {
  if (!dateIso?.trim()) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "America/New_York",
  }).format(new Date(dateIso));
}

type EssentialRequestsClientProps = {
  viewerProfileId: string;
  incoming: MappedEssentialRequest[];
  outgoing: MappedEssentialRequest[];
};

function StatusBadge({ status }: { status: EssentialsRequestStatus }) {
  const base =
    "inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide";
  switch (status) {
    case "pending":
      return (
        <span className={`${base} bg-amber-950/70 text-amber-200 ring-1 ring-amber-800/70`}>
          Pending
        </span>
      );
    case "accepted":
      return (
        <span className={`${base} bg-emerald-950/70 text-emerald-200 ring-1 ring-emerald-700/70`}>
          Accepted
        </span>
      );
    case "declined":
      return (
        <span className={`${base} bg-zinc-800 text-zinc-300 ring-1 ring-zinc-600`}>
          Declined
        </span>
      );
    case "completed":
      return (
        <span className={`${base} bg-indigo-950/70 text-indigo-200 ring-1 ring-indigo-700/70`}>
          Completed
        </span>
      );
    case "cancelled":
      return (
        <span className={`${base} bg-zinc-800 text-zinc-400 ring-1 ring-zinc-600`}>
          Cancelled
        </span>
      );
    default:
      return null;
  }
}

export function EssentialRequestsClient({
  viewerProfileId,
  incoming,
  outgoing,
}: EssentialRequestsClientProps) {
  const router = useRouter();
  const viewerId = viewerProfileId.trim();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!success) return;
    const t = window.setTimeout(() => setSuccess(null), 5000);
    return () => window.clearTimeout(t);
  }, [success]);

  function showSuccess(message: string) {
    setError(null);
    setSuccess(message);
  }

  /** Inbound list is seller-side only; still assert `sellerId` matches the signed-in profile. */
  const isIncomingSeller = (r: MappedEssentialRequest) =>
    viewerId.length > 0 && r.sellerId === viewerId;

  return (
    <div className="space-y-10">
      <p className="text-sm text-zinc-400">
        <Link href="/essentials" className={textLinkIndigoSm}>
          ← Back to Essentials
        </Link>
      </p>

      {success ? (
        <p
          role="status"
          className="rounded-xl border border-emerald-800/60 bg-emerald-950/40 px-3 py-2 text-sm text-emerald-100"
        >
          {success}
        </p>
      ) : null}
      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-800/60 bg-red-950/40 px-3 py-2 text-sm text-red-200"
        >
          {error}
        </p>
      ) : null}

      <section aria-labelledby="essentials-inbound-heading">
        <h2
          id="essentials-inbound-heading"
          className="text-base font-semibold text-white sm:text-lg"
        >
          Requests for my Essentials
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          These are requests from students who want your listed items. Accept or decline from here.
        </p>
        <p className="mt-1 text-sm text-zinc-500">
          When you accept, the buyer gets a heads-up — coordinate pickup in person or via their
          CampusConnect profile.
        </p>
        {incoming.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">
            Nobody has requested your listed items yet.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {incoming.map((r) => (
              <li
                key={r.id}
                id={`essential-request-${r.id}`}
                className="scroll-mt-28 rounded-xl border border-zinc-800 bg-zinc-950/50 px-4 py-3 sm:px-5 sm:py-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">{r.essentialTitle}</p>
                    <p className="mt-0.5 text-xs text-zinc-500 tabular-nums">
                      {mounted ? formatRequestDate(r.createdAtIso) : ""}
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
                <p className="mt-2 text-sm text-zinc-300">
                  <span className="font-medium text-zinc-200">Buyer:</span>{" "}
                  {r.requesterDisplayName}{" "}
                  <Link
                    href={`/provider/${encodeURIComponent(r.requesterId)}`}
                    className={textLinkIndigoSm}
                  >
                    View profile
                  </Link>
                </p>
                {r.message ? (
                  <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-400">{r.message}</p>
                ) : null}
                {isIncomingSeller(r) &&
                (r.status === "pending" || r.status === "accepted") ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {r.status === "pending" ? (
                      <>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => {
                            setError(null);
                            startTransition(async () => {
                              const res = await acceptEssentialsRequest(r.id);
                              if (!res.ok) {
                                setError(res.error);
                                return;
                              }
                              showSuccess("Request accepted.");
                              dispatchNotificationsInboxInvalidate();
                              router.refresh();
                            });
                          }}
                          className="rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => {
                            setError(null);
                            startTransition(async () => {
                              const res = await declineEssentialsRequest(r.id);
                              if (!res.ok) {
                                setError(res.error);
                                return;
                              }
                              showSuccess("Request declined.");
                              dispatchNotificationsInboxInvalidate();
                              router.refresh();
                            });
                          }}
                          className="rounded-full border border-zinc-600 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50"
                        >
                          Decline
                        </button>
                      </>
                    ) : null}
                    {r.status === "accepted" ? (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => {
                          setError(null);
                          startTransition(async () => {
                            const res = await markEssentialsRequestCompletedAction(r.id);
                            if (!res.ok) {
                              setError(res.error);
                              return;
                            }
                            showSuccess("Marked complete.");
                            dispatchNotificationsInboxInvalidate();
                            router.refresh();
                          });
                        }}
                        className="rounded-full border border-indigo-500/60 bg-indigo-950/40 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-900/50 disabled:opacity-50"
                      >
                        Mark completed
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="essentials-sent-heading">
        <h2
          id="essentials-sent-heading"
          className="text-base font-semibold text-white sm:text-lg"
        >
          Requests I sent
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          These are items you requested from other students. The seller must accept or decline.
        </p>
        <p className="mt-1 text-sm text-zinc-500">
          Textbooks, calculators, and free items stay separate from service bookings (tutoring, laundry,
          tech help, …).
        </p>
        {outgoing.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">
            Browse{" "}
            <Link href="/essentials" className={textLinkIndigoSm}>
              Essentials
            </Link>{" "}
            to request an item from another student.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {outgoing.map((r) => (
              <li
                key={`out-${r.id}`}
                className="rounded-xl border border-zinc-800 bg-zinc-950/50 px-4 py-3 sm:px-5 sm:py-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">{r.essentialTitle}</p>
                    <p className="mt-0.5 text-xs text-zinc-500 tabular-nums">
                      {mounted ? formatRequestDate(r.createdAtIso) : ""}
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
                <p className="mt-2 text-sm text-zinc-300">
                  Seller:{" "}
                  <Link
                    href={`/provider/${encodeURIComponent(r.sellerId)}`}
                    className={textLinkIndigoSm}
                  >
                    {r.sellerDisplayName}
                  </Link>
                </p>
                {r.message ? (
                  <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-400">
                    <span className="font-medium text-zinc-500">Your note:</span> {r.message}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
