"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createBookingRequest } from "@/app/browse/[listingId]/actions";

type BookingFieldKey =
  | "requesterName"
  | "requesterEmail"
  | "preferredDate"
  | "preferredTime"
  | "message";

type BookingRequestPanelProps = {
  listingId: string;
  listingTitle: string;
  /**
   * Shown inside the booking dialog only — listing page shows rating once in the provider aside.
   */
  providerRatingSummary: string;
  /** Signed-in student email from SSR — booking requires Auth; stored as `requester_email` + `requester_profile_id`. */
  viewerEmail: string | null;
  viewerDisplayName?: string | null;
  /** True when the viewer owns this listing — same as provider; self-booking is blocked. */
  isOwnServiceListing?: boolean;
};

/** Same tactile inputs as List a Service (`list-service-form`) for dark parity. */
const inputClassName =
  "w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 shadow-sm outline-none ring-indigo-500/0 transition placeholder:text-zinc-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-500/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-indigo-500/50";

/**
 * Message / Book now — authenticated students only (`requester_profile_id` on insert).
 * Signed-out users see a sign-in prompt instead of the form.
 */
export function BookingRequestPanel({
  listingId,
  listingTitle,
  providerRatingSummary,
  viewerEmail,
  viewerDisplayName,
  isOwnServiceListing = false,
}: BookingRequestPanelProps) {
  const dialogTitleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  const [requesterName, setRequesterName] = useState("");
  const [requesterEmail, setRequesterEmail] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [message, setMessage] = useState("");

  const [pending, setPending] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<BookingFieldKey, string>>
  >({});
  const [success, setSuccess] = useState(false);

  const signedIn = Boolean(viewerEmail?.trim());
  const ownListingDisabled = signedIn && isOwnServiceListing;

  const resetFormOnly = useCallback(() => {
    setRequesterName(viewerDisplayName?.trim() ?? "");
    setRequesterEmail(viewerEmail?.trim() ?? "");
    setPreferredDate("");
    setPreferredTime("");
    setMessage("");
    setFieldErrors({});
    setBannerError(null);
    setSuccess(false);
  }, [viewerEmail, viewerDisplayName]);

  const handleOpen = useCallback(() => {
    resetFormOnly();
    setOpen(true);
  }, [resetFormOnly]);

  const handleClose = useCallback(() => {
    setOpen(false);
    resetFormOnly();
    setPending(false);
  }, [resetFormOnly]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("keydown", onKey);
    queueMicrotask(() => closeButtonRef.current?.focus());
    return () => document.removeEventListener("keydown", onKey);
  }, [open, handleClose]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || !signedIn) return;

    setPending(true);
    setBannerError(null);
    setFieldErrors({});
    setSuccess(false);

    try {
      const result = await createBookingRequest({
        serviceListingId: listingId,
        requesterName,
        requesterEmail,
        preferredDate,
        preferredTime,
        message,
      });

      // Only show success when the Server Action explicitly confirms persistence (not just “truthy”).
      if (result?.ok !== true) {
        setFieldErrors(
          (result?.fieldErrors ?? {}) as Partial<Record<BookingFieldKey, string>>,
        );
        if (result && "error" in result && result.error) setBannerError(result.error);
        return;
      }

      setSuccess(true);
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : "Something went wrong. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {ownListingDisabled ? (
        <p
          role="note"
          className="mt-5 rounded-2xl border border-zinc-300 bg-zinc-100 px-4 py-3 text-sm text-zinc-800 dark:border-zinc-600 dark:bg-zinc-800/80 dark:text-zinc-200"
        >
          You cannot book your own service. Students can find this listing on{" "}
          <Link href="/browse" className="font-medium text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-400">
            Browse
          </Link>
          ; manage it under{" "}
          <Link href="/my-services" className="font-medium text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-400">
            My services
          </Link>
          .
        </p>
      ) : (
      <button
        type="button"
        className="mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70"
        onClick={handleOpen}
      >
        Message / Book now
      </button>
      )}

      {open && (
        <div className="fixed inset-0 z-40 flex items-end justify-center p-4 sm:items-center">
          <button
            type="button"
            aria-label="Dismiss booking dialog"
            className="absolute inset-0 bg-black/60 backdrop-blur-[1px]"
            onClick={handleClose}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={dialogTitleId}
            className="relative z-50 w-full max-w-lg rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id={dialogTitleId} className="text-lg font-semibold text-zinc-900 dark:text-white">
                  Booking request
                </h2>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Send a booking request for <span className="font-medium text-zinc-700 dark:text-zinc-200">{listingTitle}</span>
                  . CampusConnect notifies the provider; track status under{" "}
                  <Link href="/my-requests" className="font-medium text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-400">
                    My requests
                  </Link>
                  .
                </p>
                <p className="mt-2 text-sm font-medium text-amber-700 dark:text-amber-400">
                  {providerRatingSummary}
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleClose}
                className="shrink-0 rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                aria-label="Close"
              >
                <span aria-hidden className="text-lg leading-none">{"\u00d7"}</span>
              </button>
            </div>

            {bannerError ? (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-100"
              >
                {bannerError}
              </div>
            ) : null}

            {success ? (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/35 dark:text-emerald-100">
                <p className="font-semibold">Your request was sent.</p>
                <p className="mt-1 text-emerald-800/95 dark:text-emerald-200/90">
                  The provider will review preferred date and message. Status stays{" "}
                  <strong>pending</strong> until they reply — see{" "}
                  <Link href="/my-requests" className="font-semibold underline-offset-2 hover:underline">
                    My requests
                  </Link>
                  .
                </p>
                <button
                  type="button"
                  className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-full bg-emerald-800 px-4 text-sm font-semibold text-white hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                  onClick={handleClose}
                >
                  Close
                </button>
              </div>
            ) : null}

            {!success && !signedIn ? (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/35 dark:text-amber-100"
              >
                <p className="font-medium">Please sign in to request this service.</p>
                <p className="mt-2 text-xs leading-relaxed opacity-95">
                  Booking ties your request to your CampusConnect account and shows it under My requests.
                </p>
                <Link
                  href="/sign-in"
                  className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-full bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
                >
                  Sign in
                </Link>
                <button
                  type="button"
                  className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-full border border-zinc-300 px-4 text-sm font-semibold text-zinc-700 dark:border-zinc-600 dark:text-zinc-200"
                  onClick={handleClose}
                >
                  Close
                </button>
              </div>
            ) : null}

            {signedIn && !success ? (
              <form className="mt-5 space-y-4" onSubmit={onSubmit} noValidate>
                <BookingField
                  label="Your name"
                  htmlFor="br-name"
                  error={fieldErrors.requesterName}
                  required
                >
                  <input
                    id="br-name"
                    name="requester_name"
                    type="text"
                    autoComplete="name"
                    value={requesterName}
                    onChange={(e) => setRequesterName(e.target.value)}
                    className={inputClassName}
                    disabled={pending}
                  />
                </BookingField>

                <BookingField label="Email" htmlFor="br-email" error={fieldErrors.requesterEmail} required>
                  <input
                    id="br-email"
                    name="requester_email"
                    type="email"
                    autoComplete="email"
                    value={requesterEmail}
                    onChange={(e) => setRequesterEmail(e.target.value)}
                    className={inputClassName}
                    disabled={pending}
                    readOnly={Boolean(viewerEmail?.trim())}
                    title={
                      viewerEmail?.trim()
                        ? "Uses your signed-in campus email for notifications."
                        : undefined
                    }
                  />
                </BookingField>

                <div className="grid gap-4 sm:grid-cols-2">
                  <BookingField
                    label="Preferred date"
                    htmlFor="br-date"
                    error={fieldErrors.preferredDate}
                    required
                  >
                    <input
                      id="br-date"
                      name="preferred_date"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className={inputClassName}
                      disabled={pending}
                    />
                  </BookingField>
                  <BookingField
                    label="Preferred time"
                    htmlFor="br-time"
                    error={fieldErrors.preferredTime}
                    required
                  >
                    <input
                      id="br-time"
                      name="preferred_time"
                      type="time"
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className={inputClassName}
                      disabled={pending}
                    />
                  </BookingField>
                </div>

                <BookingField label="Message" htmlFor="br-msg" error={fieldErrors.message} required>
                  <textarea
                    id="br-msg"
                    name="message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Say what you need, location on campus if relevant, etc."
                    className={inputClassName}
                    disabled={pending}
                  />
                </BookingField>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={pending}
                    className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {pending ? "Sending…" : "Send booking request"}
                  </button>
                  <button
                    type="button"
                    className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-300 px-5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    disabled={pending}
                    onClick={handleClose}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}
          </div>
        </div>
      )}
    </>
  );
}

function BookingField({
  label,
  htmlFor,
  required,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        {label}
        {required ? <span className="ml-1 text-indigo-600 dark:text-indigo-400">*</span> : null}
      </label>
      <div className="mt-2">{children}</div>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
