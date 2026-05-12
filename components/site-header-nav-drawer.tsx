"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";
import { signOutAction } from "@/app/auth/sign-out-action";
import {
  PRIMARY_HEADER_NAV,
  type SiteHeaderNavId,
} from "@/components/site-header-nav-config";
import { useEffect, useRef, useState } from "react";

function DrawerSignOutButton() {
  const { pending } = useFormStatus();
  return <>{pending ? "Signing out…" : "Sign out"}</>;
}

type SiteHeaderNavDrawerProps = {
  signedIn: boolean;
  activeNav?: SiteHeaderNavId;
  userEmail: string | null;
};

/** Primary nav + dashboards for viewports below `lg` (`lg:hidden`). */
export function SiteHeaderNavDrawer({
  signedIn,
  activeNav,
  userEmail,
}: SiteHeaderNavDrawerProps) {
  const [open, setOpen] = useState(false);
  const essentialsInboxHref = signedIn
    ? "/essentials/requests"
    : `/sign-in?next=${encodeURIComponent("/essentials/requests")}`;

  useEffect(() => {
    if (!open) return;
    function onKey(ev: KeyboardEvent) {
      if (ev.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const panelRef = useRef<HTMLDivElement>(null);

  function rowClass(current: SiteHeaderNavId | undefined): string {
    return (
      "block rounded-xl px-3 py-2.5 text-sm font-medium " +
      (activeNav === current
        ? "bg-indigo-950/70 text-indigo-200"
        : "text-zinc-200 hover:bg-zinc-900")
    );
  }

  return (
    <div className="relative shrink-0 lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="site-header-nav-drawer"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-600/80 bg-zinc-900/80 text-zinc-200 transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
      >
        <span aria-hidden className="text-lg leading-none">
          {open ? "✕" : "☰"}
        </span>
      </button>

      {open ? (
        <>
          <button
            type="button"
            aria-label="Close overlay"
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <div
            id="site-header-nav-drawer"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="site-header-drawer-title"
            className="fixed top-14 right-4 z-50 max-h-[calc(100dvh-4.5rem)] w-[min(100vw-2rem,22rem)] origin-top overflow-y-auto rounded-2xl border border-zinc-700/90 bg-zinc-950 shadow-2xl"
          >
            <div className="border-b border-zinc-800 p-4">
              <p
                id="site-header-drawer-title"
                className="text-xs font-semibold tracking-wide text-zinc-500 uppercase"
              >
                Menu
              </p>
              {signedIn && userEmail ? (
                <p className="mt-1 truncate text-sm text-zinc-300">{userEmail}</p>
              ) : null}
            </div>

            <div className="space-y-1 p-3">
              <p className="mb-2 px-1 text-[0.65rem] font-semibold tracking-wide text-zinc-500 uppercase">
                Explore
              </p>
              {PRIMARY_HEADER_NAV.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={activeNav === item.id ? "page" : undefined}
                  className={rowClass(item.id)}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {signedIn ? (
              <>
                <div className="space-y-1 border-t border-zinc-800 p-3">
                  <p className="mb-2 px-1 text-[0.65rem] font-semibold tracking-wide text-zinc-500 uppercase">
                    Dashboard
                  </p>
                  <Link
                    href="/account"
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-900"
                    onClick={() => setOpen(false)}
                  >
                    Account
                  </Link>
                  <Link
                    href="/my-requests"
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-900"
                    onClick={() => setOpen(false)}
                  >
                    My Requests
                  </Link>
                  <Link
                    href="/my-services"
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-900"
                    onClick={() => setOpen(false)}
                  >
                    My Services
                  </Link>
                  <Link
                    href={essentialsInboxHref}
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-emerald-200 hover:bg-emerald-950/50"
                    onClick={() => setOpen(false)}
                  >
                    Essentials inbox
                  </Link>
                </div>
                <div className="border-t border-zinc-800 p-3 pb-5">
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
                    >
                      <DrawerSignOutButton />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="border-t border-zinc-800 p-3 pb-5">
                <Link
                  href="/sign-in"
                  className="block rounded-xl bg-white px-3 py-2.5 text-center text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
                  onClick={() => setOpen(false)}
                >
                  Sign in
                </Link>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
