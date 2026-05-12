"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const btnClass =
  "inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full bg-white px-3 py-2 text-xs font-semibold text-zinc-900 shadow-sm transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 sm:gap-2 sm:text-sm lg:px-4";

export function PostListingMenu() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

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
        onClick={() => setOpen((o) => !o)}
        className={btnClass}
      >
        Post listing
        <span aria-hidden className="text-[0.65rem] opacity-70">
          {open ? "▴" : "▾"}
        </span>
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Post a listing options"
          className="absolute right-0 top-full z-50 mt-2 min-w-[12rem] overflow-hidden rounded-xl border border-zinc-700/90 bg-zinc-950 py-1 text-sm shadow-xl shadow-black/40"
        >
          <Link
            role="menuitem"
            href="/list-service"
            className="block px-4 py-2.5 font-medium text-zinc-100 transition hover:bg-zinc-900"
            onClick={() => setOpen(false)}
          >
            List a service
          </Link>
          <Link
            role="menuitem"
            href="/essentials/new"
            className="block px-4 py-2.5 font-medium text-zinc-100 transition hover:bg-zinc-900"
            onClick={() => setOpen(false)}
          >
            List an item
          </Link>
        </div>
      ) : null}
    </div>
  );
}
