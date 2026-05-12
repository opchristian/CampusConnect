"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { sendBookingMessage } from "@/app/booking-messages/actions";
import type { BookingMessageView } from "@/lib/booking-messages/types";
import { dispatchNotificationsInboxInvalidate } from "@/lib/notifications/inbox-invalidate-event";
import { fieldInputClassName } from "@/lib/ui/field-input-class";

type BookingThreadSectionProps = {
  bookingRequestId: string;
  viewerProfileId: string;
  /** Both booking participant profile UUIDs from SSR (see `booking_requests`). */
  requesterProfileId: string;
  providerProfileId: string;
  messages: BookingMessageView[];
};

export function BookingThreadSection({
  bookingRequestId,
  viewerProfileId,
  requesterProfileId,
  providerProfileId,
  messages,
}: BookingThreadSectionProps) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const [busy, startTransition] = useTransition();

  function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setErr(null);
    setWarn(null);
    const trimmed = text.trim();
    if (!trimmed) {
      setErr("Write a message first.");
      return;
    }
    startTransition(async () => {
      const result = await sendBookingMessage(bookingRequestId, trimmed, {
        requesterProfileId,
        providerProfileId,
      });
      if (!result.ok) {
        setErr(result.error);
        return;
      }
      setText("");
      if ("notificationWarning" in result && result.notificationWarning) {
        setWarn(result.notificationWarning);
      } else {
        setWarn(null);
      }
      dispatchNotificationsInboxInvalidate();
      router.refresh();
    });
  }

  return (
    <section
      id={`booking-thread-${bookingRequestId}`}
      className="mt-4 border-t border-zinc-800 pt-4 scroll-mt-24"
      aria-labelledby={`booking-thread-heading-${bookingRequestId}`}
    >
      <h3
        id={`booking-thread-heading-${bookingRequestId}`}
        className="text-sm font-semibold text-white"
      >
        Booking chat
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-zinc-500">
        Messages stay with this request. The other person gets an in-app notification.
      </p>

      <ul className="mt-3 max-h-52 space-y-2 overflow-y-auto rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-2 text-sm">
        {messages.length === 0 ? (
          <li className="px-2 py-4 text-center text-xs text-zinc-500">
            No follow-up messages yet — say hello or share details.
          </li>
        ) : (
          messages.map((m) => {
            const mine = m.senderProfileId === viewerProfileId;
            return (
              <li
                key={m.id}
                className={
                  mine
                    ? "ml-6 rounded-lg bg-indigo-950/60 px-3 py-2 text-indigo-100"
                    : "mr-6 rounded-lg bg-zinc-800/80 px-3 py-2 text-zinc-200"
                }
              >
                <p className="whitespace-pre-wrap break-words leading-relaxed">{m.message}</p>
                <p className="mt-1 text-[0.65rem] font-medium uppercase tracking-wide text-zinc-500">
                  {mine ? "You" : m.senderName} · {m.createdAtDisplay}
                </p>
              </li>
            );
          })
        )}
      </ul>

      <form className="mt-3 space-y-2" onSubmit={onSubmit} noValidate>
        <label className="sr-only" htmlFor={`thread-msg-${bookingRequestId}`}>
          Message
        </label>
        <textarea
          id={`thread-msg-${bookingRequestId}`}
          name="message"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={busy}
          placeholder="Type an update or question…"
          className={fieldInputClassName + " min-h-[4.5rem] resize-y"}
        />
        {err ? (
          <p role="alert" className="text-xs text-red-300">
            {err}
          </p>
        ) : null}
        {warn ? (
          <p role="status" className="text-xs text-amber-200/90">
            {warn}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-9 items-center justify-center rounded-full bg-zinc-100 px-4 text-xs font-semibold text-zinc-900 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "Sending…" : "Send message"}
        </button>
      </form>
    </section>
  );
}
