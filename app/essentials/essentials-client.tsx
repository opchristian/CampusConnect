"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EssentialsMyListings } from "@/components/essentials-my-listings";
import { EssentialsListingCard } from "@/components/essentials-listing-card";
import { FilterChip } from "@/components/filter-chip";
import { SearchIcon } from "@/components/icons/search-icon";
import { SectionInner } from "@/components/section-inner";
import { filterEssentialsListings } from "@/lib/essentials/filter-essentials";
import {
  essentialsKindUrlSlug,
  parseEssentialsTypeParam,
} from "@/lib/essentials/parse-type-param";
import type { EssentialsKind, EssentialsListing } from "@/lib/essentials/types";
import { textLinkIndigoInlineSm, textLinkIndigoSm } from "@/lib/ui/text-link-indigo";

type EssentialsClientProps = {
  listings: EssentialsListing[];
  myListings: EssentialsListing[];
  viewerProfileId: string | null;
};

export function EssentialsClient({
  listings,
  myListings,
  viewerProfileId,
}: EssentialsClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState("");
  const listedBanner = searchParams.get("listed") === "1";

  const kind = useMemo(
    () => parseEssentialsTypeParam(searchParams.get("type") ?? undefined),
    [searchParams],
  );

  function setListedBannerDismissed() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("listed");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function setKindInUrl(next: EssentialsKind | "all") {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "all") {
      params.delete("type");
    } else {
      params.set("type", essentialsKindUrlSlug(next));
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const deferredQuery = useDeferredValue(query);
  const filtered = useMemo(
    () =>
      filterEssentialsListings(listings, {
        query: deferredQuery,
        kind,
      }),
    [listings, deferredQuery, kind],
  );

  const signedIn = Boolean(viewerProfileId);
  /** Signed-in user and no rows loaded from Supabase for this browse feed. */
  const databaseEmptyForViewer = signedIn && listings.length === 0;

  /** Browse feed had rows before client-side filtering, but filters hide every card. */
  const noMatchingFilters =
    signedIn && listings.length > 0 && filtered.length === 0;

  const showAnonymousEmptyBrowse = !signedIn && listings.length === 0;

  return (
    <>
      {listedBanner ? (
        <div className="border-b border-emerald-800/50 bg-emerald-950/50 py-3 text-emerald-100">
          <SectionInner>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium">
                Your item is listed on Essentials. Thanks for helping another student save.
              </p>
              <button
                type="button"
                onClick={() => setListedBannerDismissed()}
                className="shrink-0 rounded-full border border-emerald-700/60 px-3 py-1 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-900/50"
              >
                Dismiss
              </button>
            </div>
          </SectionInner>
        </div>
      ) : null}

      <section
        className="border-b border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-zinc-900/40"
        aria-labelledby="essentials-hero-heading"
      >
        <SectionInner>
          <div className="py-8 sm:py-10">
            <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
              Academic essentials
            </p>
            <h1
              id="essentials-hero-heading"
              className="mt-2 max-w-2xl text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-white"
            >
              Textbooks, calculators & more from peers.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              A campus corner of CampusConnect for course materials and student gear.
              Meet buyers and sellers in person — payments stay between you.
            </p>
            {!signedIn ? (
              <p className="mt-4 max-w-2xl text-sm text-amber-200/90">
                <Link href="/sign-in" className={textLinkIndigoInlineSm}>
                  Sign in
                </Link>{" "}
                to browse available listings from other students.
              </p>
            ) : null}
            <div className="mt-5 flex flex-wrap items-center gap-3 sm:gap-4">
              <Link
                href="/essentials/new"
                className="inline-flex min-h-10 items-center justify-center rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
              >
                List an item
              </Link>
              <Link
                href={
                  signedIn
                    ? "/essentials/requests"
                    : `/sign-in?next=${encodeURIComponent("/essentials/requests")}`
                }
                className="inline-flex min-h-10 items-center justify-center rounded-full border border-emerald-600/50 bg-transparent px-5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 dark:border-emerald-500/45 dark:text-emerald-100 dark:hover:bg-emerald-950/50"
              >
                Essentials inbox
              </Link>
            </div>
          </div>
        </SectionInner>
      </section>

      <section
        className="border-b border-zinc-200/80 py-6 dark:border-zinc-800/80"
        aria-label="Search and filters"
      >
        <SectionInner>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="w-full lg:max-w-md">
              <label htmlFor="essentials-search" className="sr-only">
                Search essentials
              </label>
              <div className="relative">
                <span
                  className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-zinc-400"
                  aria-hidden
                >
                  <SearchIcon />
                </span>
                <input
                  id="essentials-search"
                  type="search"
                  inputMode="search"
                  autoComplete="off"
                  placeholder="Title, course code, seller, pickup zone…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-zinc-200 bg-white pr-4 pl-11 text-sm text-zinc-900 shadow-sm outline-none ring-indigo-500/0 transition placeholder:text-zinc-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-500/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-indigo-500/50"
                />
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <p className="mb-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-500">
                  Category
                </p>
                <div
                  role="group"
                  aria-label="Filter by category"
                  className="flex flex-wrap gap-2"
                >
                  <FilterChip pressed={kind === "all"} onClick={() => setKindInUrl("all")}>
                    All
                  </FilterChip>
                  <FilterChip
                    pressed={kind === "Textbook"}
                    onClick={() => setKindInUrl("Textbook")}
                  >
                    Textbooks
                  </FilterChip>
                  <FilterChip
                    pressed={kind === "Calculator"}
                    onClick={() => setKindInUrl("Calculator")}
                  >
                    Calculators
                  </FilterChip>
                  <FilterChip pressed={kind === "Other"} onClick={() => setKindInUrl("Other")}>
                    Other
                  </FilterChip>
                </div>
              </div>
            </div>
          </div>
        </SectionInner>
      </section>

      {viewerProfileId ? (
        <section
          className="border-b border-zinc-200/80 py-6 dark:border-zinc-800/80"
          aria-labelledby="essentials-mine-heading"
        >
          <SectionInner>
            <EssentialsMyListings listings={myListings} />
          </SectionInner>
        </section>
      ) : null}

      <section
        id="results"
        className="flex-1 py-8 sm:py-10"
        aria-live="polite"
        aria-busy={deferredQuery !== query}
      >
        <SectionInner>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
              {filtered.length === listings.length
                ? "Available listings"
                : "Matching listings"}
            </h2>
            {signedIn && listings.length > 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Showing{" "}
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  {filtered.length}
                </span>{" "}
                of {listings.length}
              </p>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/80 px-6 py-12 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
              {showAnonymousEmptyBrowse ? (
                <>
                  <p className="text-base font-medium text-zinc-800 dark:text-zinc-100">
                    Sign in to see what other students are selling.
                  </p>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                    You can list items after you create an account.
                  </p>
                  <Link
                    href="/sign-in"
                    className="mt-6 inline-flex min-h-10 items-center justify-center rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                  >
                    Sign in
                  </Link>
                </>
              ) : databaseEmptyForViewer ? (
                <>
                  <p
                    role="status"
                    className="text-base font-medium text-zinc-800 dark:text-zinc-100"
                  >
                    No essentials listed yet. Be the first to list a textbook or calculator.
                  </p>
                  <Link
                    href="/essentials/new"
                    className="mt-6 inline-flex min-h-10 items-center justify-center rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                  >
                    List an item
                  </Link>
                </>
              ) : noMatchingFilters ? (
                <>
                  <p className="text-base font-medium text-zinc-800 dark:text-zinc-100">
                    Nothing matches that search or filter.
                  </p>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                    Try selecting &ldquo;All,&rdquo; or clear your search keywords.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setKindInUrl("all");
                    }}
                    className="mt-6 inline-flex h-10 min-h-[2.5rem] items-center justify-center rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                  >
                    Reset filters
                  </button>
                </>
              ) : null}
            </div>
          ) : (
            <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {filtered.map((item) => (
                <li key={item.id}>
                  <EssentialsListingCard item={item} viewerProfileId={viewerProfileId} />
                </li>
              ))}
            </ul>
          )}
          {signedIn && listings.length > 0 ? (
            <p className="mt-8 text-center text-xs text-zinc-500">
              <Link href="/essentials/new" className={textLinkIndigoSm}>
                List your item
              </Link>
            </p>
          ) : null}
        </SectionInner>
      </section>
    </>
  );
}
