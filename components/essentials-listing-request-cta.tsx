"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { submitEssentialsRequest } from "@/app/essentials/requests/actions";
import { ESSENTIALS_DEFAULT_REQUEST_COPY } from "@/lib/essentials/default-request-copy";
import type { EssentialsListing } from "@/lib/essentials/types";
import { dispatchNotificationsInboxInvalidate } from "@/lib/notifications/inbox-invalidate-event";
import { textLinkIndigoInlineSm } from "@/lib/ui/text-link-indigo";

type EssentialsListingRequestCtaProps = {
  item: EssentialsListing;
  viewerProfileId: string | null;
};

export function EssentialsListingRequestCta({
  item,
  viewerProfileId,
}: EssentialsListingRequestCtaProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState(ESSENTIALS_DEFAULT_REQUEST_COPY);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!item.isAvailable) {
    return null;
  }

  const viewer = viewerProfileId?.trim() ?? "";

  if (viewer === item.sellerId) {
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!viewer) return;
    setPending(true);
    setError(null);
    const msg = message.trim().slice(0, 4000);
    const result = await submitEssentialsRequest({
      essentialId: item.id,
      sellerId: item.sellerId,
      message: msg || undefined,
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setOpen(false);
    dispatchNotificationsInboxInvalidate();
    router.refresh();
  }

  if (!viewer) {
    return (
      <Link
        href={`/sign-in?next=${encodeURIComponent("/essentials")}`}
        className="inline-flex h-11 min-h-[2.75rem] w-full items-center justify-center rounded-full border border-indigo-500/50 bg-transparent text-sm font-semibold text-indigo-200 transition hover:bg-indigo-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/45"
      >
        Sign in to request item
      </Link>
    );
  }

  return (
    <div className="w-full">
      <button
        type="button"
        className="inline-flex h-11 min-h-[2.75rem] w-full cursor-pointer items-center justify-center rounded-full border border-emerald-500/50 bg-transparent text-sm font-semibold text-emerald-100 transition hover:bg-emerald-950/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
      >
        Request item
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-black/60"
            onClick={() => (!pending ? setOpen(false) : null)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-700 bg-zinc-950 p-5 shadow-xl">
            <h2 className="text-lg font-semibold text-white">Request item</h2>
            <p className="mt-1 text-sm text-zinc-400">
              {item.title.slice(0, 120)}
              {item.title.length > 120 ? "…" : ""}
            </p>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Message <span className="font-normal text-zinc-600">(optional)</span>
                <textarea
                  value={message}
                  disabled={pending}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/35 disabled:opacity-60"
                />
              </label>
              {error ? (
                <p role="alert" className="text-sm text-red-300">
                  {error}
                </p>
              ) : (
                <p className="text-xs text-zinc-500">
                  The seller receives this in notifications and{" "}
                  <Link href="/essentials/requests" className={textLinkIndigoInlineSm}>
                    Essential requests
                  </Link>
                  .
                </p>
              )}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setOpen(false)}
                  className="inline-flex flex-1 min-h-11 items-center justify-center rounded-full border border-zinc-600 text-sm font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="inline-flex flex-1 min-h-11 items-center justify-center rounded-full bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  {pending ? "Sending…" : "Send request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
