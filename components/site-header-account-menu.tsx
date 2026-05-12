"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";
import { signOutAction } from "@/app/auth/sign-out-action";
import { useEffect, useRef, useState } from "react";

function MenuSignOutLabel() {
  const { pending } = useFormStatus();
  return <>{pending ? "Signing out…" : "Sign out"}</>;
}

const menuLinkClass =
  "block px-4 py-2.5 text-sm font-medium text-zinc-100 transition hover:bg-zinc-900";

type SiteHeaderAccountMenuProps = {
  essentialsInboxHref: string;
};

/** Desktop dropdown: dashboard links + sign-out (browse nav stays inline on the header). */
export function SiteHeaderAccountMenu({
  essentialsInboxHref,
}: SiteHeaderAccountMenuProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(ev: KeyboardEvent) {
      if (ev.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onDoc(ev: MouseEvent) {
      if (wrapRef.current?.contains(ev.target as Node)) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={open ? "Close account menu" : "Open account menu"}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-zinc-600/90 bg-zinc-900/60 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 sm:text-sm"
      >
        Account
        <span aria-hidden className="text-[0.65rem] opacity-70">
          {open ? "▴" : "▾"}
        </span>
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Account menu"
          className="absolute right-0 top-full z-50 mt-2 min-w-[14rem] overflow-hidden rounded-xl border border-zinc-700/90 bg-zinc-950 py-1 text-sm shadow-xl shadow-black/40"
        >
          <Link
            role="menuitem"
            href="/account"
            className={menuLinkClass}
            onClick={() => setOpen(false)}
          >
            Account
          </Link>
          <Link
            role="menuitem"
            href="/my-requests"
            className={menuLinkClass}
            onClick={() => setOpen(false)}
          >
            My Requests
          </Link>
          <Link
            role="menuitem"
            href="/my-services"
            className={menuLinkClass}
            onClick={() => setOpen(false)}
          >
            My Services
          </Link>
          <Link
            role="menuitem"
            href={essentialsInboxHref}
            className={`${menuLinkClass} text-emerald-100`}
            onClick={() => setOpen(false)}
          >
            Essentials inbox
          </Link>
          <div className="border-t border-zinc-800 pt-1">
            <form action={signOutAction} className="px-2 pb-1">
              <button
                role="menuitem"
                type="submit"
                className="mt-1 w-full rounded-lg px-2 py-2.5 text-left text-sm font-medium text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
              >
                <MenuSignOutLabel />
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
