"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/app/notifications/actions";
import type { HeaderNotificationItem } from "@/lib/notifications/types";
import { loadNotificationsInbox } from "@/lib/notifications/load-notifications-inbox";
import { NOTIFICATIONS_INBOX_INVALIDATE_EVENT } from "@/lib/notifications/inbox-invalidate-event";
import {
  isNotificationAudioRunning,
  playSoftNotificationChime,
  unlockNotificationAudio,
} from "@/lib/notifications/play-soft-notification-chime";
import { formatStableDateTime } from "@/lib/datetime/format-stable-date-time";
import { getSupabaseBrowser } from "@/lib/supabase/client";

function formatNotifyTime(iso: string): string {
  const t = formatStableDateTime(iso);
  return t || iso;
}

const POLL_MS = 12_000;

type NotificationsMenuProps = {
  /** When null, the bell is hidden (signed out). */
  viewerProfileId: string | null;
  initialItems: HeaderNotificationItem[];
  initialUnreadCount: number;
};

export function NotificationsMenu({
  viewerProfileId,
  initialItems,
  initialUnreadCount,
}: NotificationsMenuProps) {
  const router = useRouter();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [items, setItems] = useState(initialItems);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [toast, setToast] = useState<string | null>(null);
  const prevUnreadRef = useRef<number | null>(null);
  const skipNextUnreadBumpSoundRef = useRef(false);
  const lastViewerProfileRef = useRef<string | null>(null);
  /** Avoid double audio if the same Realtime INSERT callback fires twice. */
  const lastRealtimeNotificationIdRef = useRef<string | null>(null);
  const unreadCountRef = useRef(unreadCount);
  const [soundUnlocked, setSoundUnlocked] = useState(false);

  useEffect(() => {
    unreadCountRef.current = unreadCount;
  }, [unreadCount]);

  const enableNotificationSound = useCallback(async () => {
    const ok = await unlockNotificationAudio();
    if (ok) {
      setSoundUnlocked(true);
      playSoftNotificationChime();
    }
  }, []);

  useEffect(() => {
    if (!viewerProfileId) return;
    // Align with persisted audio-unlock preference after SSR session applies.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-way sync mount
    setSoundUnlocked(isNotificationAudioRunning());
  }, [viewerProfileId]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- hydrate inbox when SSR snapshot changes */
    setItems(initialItems);
    setUnreadCount(initialUnreadCount);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [initialItems, initialUnreadCount]);

  /**
   * First user gesture (click / tap / key) unlocks Web Audio (Safari / Chrome).
   * If there are already unreads, play one chime immediately after unlock.
   */
  useEffect(() => {
    if (!viewerProfileId) return;
    let done = false;
    const onFirstInteraction = () => {
      if (done) return;
      done = true;
      void unlockNotificationAudio().then((ok) => {
        if (ok) setSoundUnlocked(true);
        if (ok && unreadCountRef.current > 0) {
          playSoftNotificationChime();
        }
      });
      window.removeEventListener("pointerdown", onFirstInteraction, true);
      window.removeEventListener("keydown", onFirstInteraction, true);
    };
    window.addEventListener("pointerdown", onFirstInteraction, true);
    window.addEventListener("keydown", onFirstInteraction, true);
    return () => {
      window.removeEventListener("pointerdown", onFirstInteraction, true);
      window.removeEventListener("keydown", onFirstInteraction, true);
    };
  }, [viewerProfileId]);

  /**
   * Sound (single short chime, no loop): (1) backlog on first attach with unread,
   * (2) unread 0 → N from poll/refetch unless Realtime just handled it,
   * (3) Realtime INSERT (deduped by notification id).
   */
  useEffect(() => {
    if (!viewerProfileId) return;

    if (lastViewerProfileRef.current !== viewerProfileId) {
      lastViewerProfileRef.current = viewerProfileId;
      prevUnreadRef.current = null;
      skipNextUnreadBumpSoundRef.current = false;
      lastRealtimeNotificationIdRef.current = null;
    }

    if (prevUnreadRef.current === null) {
      prevUnreadRef.current = unreadCount;
      if (unreadCount > 0) {
        playSoftNotificationChime();
      }
      return;
    }
    const prev = prevUnreadRef.current;
    prevUnreadRef.current = unreadCount;
    if (prev === 0 && unreadCount > 0) {
      if (skipNextUnreadBumpSoundRef.current) {
        skipNextUnreadBumpSoundRef.current = false;
        return;
      }
      playSoftNotificationChime();
    }
  }, [unreadCount, viewerProfileId]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const refetchInbox = useCallback(async () => {
    if (!viewerProfileId) return;
    try {
      const supabase = getSupabaseBrowser();
      const next = await loadNotificationsInbox(supabase, viewerProfileId);
      setItems(next.items);
      setUnreadCount(next.unreadCount);
    } catch (e) {
      console.error("[NotificationsMenu] refetchInbox", e);
    }
  }, [viewerProfileId]);

  useEffect(() => {
    if (!viewerProfileId) return;
    const supabase = getSupabaseBrowser();
    const channel = supabase
      .channel(`notifications-inbox:${viewerProfileId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `recipient_profile_id=eq.${viewerProfileId}`,
        },
        (payload) => {
          const row = payload.new as { id?: unknown; type?: string } | null;
          const nid = row?.id != null ? String(row.id).trim() : "";
          if (nid && lastRealtimeNotificationIdRef.current === nid) {
            skipNextUnreadBumpSoundRef.current = true;
            void refetchInbox();
            return;
          }
          if (nid) lastRealtimeNotificationIdRef.current = nid;

          playSoftNotificationChime();
          skipNextUnreadBumpSoundRef.current = true;
          void refetchInbox();

          const t = typeof row?.type === "string" ? row.type : "";
          if (t === "new_booking_message") {
            setToast("New booking message");
          } else if (t === "essential_request" || t.startsWith("essentials_request_")) {
            setToast("Essentials request");
          }
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [viewerProfileId, refetchInbox]);

  useEffect(() => {
    if (!viewerProfileId) return;
    const id = window.setInterval(() => {
      void refetchInbox();
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [viewerProfileId, refetchInbox]);

  useEffect(() => {
    if (!viewerProfileId) return;
    function onVisibility() {
      if (document.visibilityState === "visible") {
        void refetchInbox();
      }
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () =>
      document.removeEventListener("visibilitychange", onVisibility);
  }, [viewerProfileId, refetchInbox]);

  useEffect(() => {
    if (!viewerProfileId) return;
    function onInvalidate() {
      void refetchInbox();
    }
    window.addEventListener(NOTIFICATIONS_INBOX_INVALIDATE_EVENT, onInvalidate);
    return () =>
      window.removeEventListener(
        NOTIFICATIONS_INBOX_INVALIDATE_EVENT,
        onInvalidate,
      );
  }, [viewerProfileId, refetchInbox]);

  useEffect(() => {
    if (!open) return;
    function onDocMouseDown(ev: MouseEvent) {
      const t = ev.target as Node;
      if (
        panelRef.current?.contains(t) ||
        triggerRef.current?.contains(t)
      ) {
        return;
      }
      setOpen(false);
    }
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, [open]);

  if (!viewerProfileId) {
    return null;
  }

  return (
    <div className="relative shrink-0">
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-4 right-4 z-50 max-w-[min(90vw,18rem)] rounded-xl border border-zinc-700/90 bg-zinc-900/95 px-3 py-2.5 text-sm font-medium text-zinc-100 shadow-lg shadow-black/50 backdrop-blur-md"
        >
          {toast}
        </div>
      ) : null}
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        onPointerDown={() => {
          void unlockNotificationAudio().then((ok) => {
            if (ok) setSoundUnlocked(true);
          });
        }}
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-300 transition hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
      >
        <span
          aria-hidden
          className={
            "inline-block text-lg leading-none " +
            (unreadCount > 0 && !open ? "cc-bell-unread-attention" : "")
          }
        >
          🔔
        </span>
        {unreadCount > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-rose-600 px-1 text-[0.65rem] font-bold text-white shadow-sm">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 z-40 mt-2 w-[min(100vw-1.5rem,22rem)] overflow-hidden rounded-2xl border border-zinc-700/90 bg-zinc-950 shadow-xl shadow-black/40"
        >
          <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
              Notifications
            </p>
            <div className="flex items-center gap-2">
              {!soundUnlocked ? (
                <button
                  type="button"
                  onClick={() => void enableNotificationSound()}
                  className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
                >
                  Enable sound
                </button>
              ) : null}
              {unreadCount > 0 ? (
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  startTransition(async () => {
                    await markAllNotificationsRead();
                    setItems((prev) => prev.map((i) => ({ ...i, isRead: true })));
                    setUnreadCount(0);
                    await router.refresh();
                  });
                }}
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300 disabled:opacity-50"
              >
                Mark all read
              </button>
            ) : null}
            </div>
          </div>

          <ul className="max-h-[min(70vh,22rem)] overflow-y-auto p-0">
            {items.length === 0 ? (
              <li className="px-4 py-10 text-center text-sm text-zinc-500">
                You&apos;re all caught up.
              </li>
            ) : (
              items.map((n) => (
                <li
                  key={n.id}
                  className={
                    "border-b border-zinc-800/80 last:border-b-0 " +
                    (n.isRead ? "bg-transparent" : "bg-indigo-950/15")
                  }
                >
                  <Link
                    href={n.href}
                    className="block px-3 py-3 text-left transition hover:bg-zinc-900/80"
                    onClick={(e) => {
                      e.preventDefault();
                      setOpen(false);
                      startTransition(async () => {
                        if (!n.isRead) {
                          await markNotificationRead(n.id);
                          setItems((prev) =>
                            prev.map((i) =>
                              i.id === n.id ? { ...i, isRead: true } : i,
                            ),
                          );
                          setUnreadCount((c) => Math.max(0, c - 1));
                        }
                        router.push(n.href);
                        await router.refresh();
                      });
                    }}
                  >
                    <p className="text-sm font-semibold text-white">{n.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                      {n.body}
                    </p>
                    <p className="mt-2 text-[0.65rem] font-medium text-zinc-500">
                      {formatNotifyTime(n.createdAt)}
                      {n.isRead ? "" : " · Unread"}
                    </p>
                  </Link>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
