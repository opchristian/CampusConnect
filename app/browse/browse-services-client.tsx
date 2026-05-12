"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FilterChip } from "@/components/filter-chip";
import { SearchIcon } from "@/components/icons/search-icon";
import { SectionInner } from "@/components/section-inner";
import { ServiceListingCard } from "@/components/service-listing-card";
import {
  ALL_SERVICE_CATEGORIES,
  categoryChipLabel,
  type ServiceCategory,
} from "@/lib/browse/categories";
import { filterServiceListings } from "@/lib/browse/filter-listings";
import { parseBudgetParam } from "@/lib/browse/parse-budget-param";
import { parseCategorySearchParam } from "@/lib/browse/parse-category-param";
import { parseProfileParam } from "@/lib/browse/parse-profile-param";
import type { ServiceListing } from "@/lib/browse/types";

type BrowseServicesClientProps = {
  listings: ServiceListing[];
};

export function BrowseServicesClient({ listings }: BrowseServicesClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState("");

  const category = useMemo(
    () =>
      parseCategorySearchParam(searchParams.get("category") ?? undefined),
    [searchParams],
  );

  const budgetOnly = useMemo(
    () => parseBudgetParam(searchParams.get("budget") ?? undefined),
    [searchParams],
  );

  const profileOnly = useMemo(
    () => parseProfileParam(searchParams.get("profile") ?? undefined),
    [searchParams],
  );

  function setCategoryAndUrl(next: ServiceCategory | "all") {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "all") {
      params.delete("category");
    } else {
      params.set("category", next);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function setBudgetInUrl(next: boolean) {
    const params = new URLSearchParams(searchParams.toString());
    if (next) {
      params.set("budget", "1");
    } else {
      params.delete("budget");
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function setProfileInUrl(next: boolean) {
    const params = new URLSearchParams(searchParams.toString());
    if (next) {
      params.set("profile", "1");
    } else {
      params.delete("profile");
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(
    () =>
      filterServiceListings(listings, {
        query: deferredQuery,
        category,
        budgetOnly,
        profileOnly,
      }),
    [listings, deferredQuery, category, budgetOnly, profileOnly],
  );

  return (
    <>
      <section
        className="border-b border-zinc-800/80 bg-zinc-900/40"
        aria-labelledby="browse-hero-heading"
      >
        <SectionInner>
          <div className="py-10 sm:py-12">
            <p className="text-sm font-semibold tracking-wide text-indigo-400 uppercase">
              Campus marketplace
            </p>
            <h1
              id="browse-hero-heading"
              className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            >
              Find trusted, budget-conscious help from peers on campus.
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-400">
              Open a provider&apos;s full profile to see bio, campus zone, and
              everything they offer — or filter to peers who have already completed a
              profile. Pair that with category search and budget-friendly tags.
            </p>
          </div>
        </SectionInner>
      </section>

      <section className="border-b border-zinc-800/80 py-8" aria-label="Search and filters">
        <SectionInner>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="w-full lg:max-w-md">
              <label htmlFor="service-search" className="sr-only">
                Search listings
              </label>
              <div className="relative">
                <span
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                  aria-hidden
                >
                  <SearchIcon />
                </span>
                <input
                  id="service-search"
                  type="search"
                  inputMode="search"
                  autoComplete="off"
                  placeholder="Try “tutor”, “headshot”, “move”, or a name…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-zinc-700 bg-zinc-950 pl-11 pr-4 text-sm text-zinc-50 shadow-sm outline-none ring-indigo-500/0 transition placeholder:text-zinc-500 focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/15"
                />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="mb-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-500">
                Category
              </p>
              <div
                role="group"
                aria-label="Filter by category"
                className="flex flex-wrap gap-2"
              >
                <FilterChip
                  pressed={category === "all"}
                  onClick={() => setCategoryAndUrl("all")}
                >
                  All
                </FilterChip>
                {ALL_SERVICE_CATEGORIES.map((c) => (
                  <FilterChip
                    key={c}
                    pressed={category === c}
                    onClick={() => setCategoryAndUrl(c)}
                  >
                    <span className="sm:hidden">{categoryChipLabel[c]}</span>
                    <span className="hidden sm:inline">{c}</span>
                  </FilterChip>
                ))}
              </div>
              <p className="mb-2 mt-5 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-500">
                Price focus
              </p>
              <div
                role="group"
                aria-label="Filter by price focus"
                className="flex flex-wrap gap-2"
              >
                <FilterChip
                  pressed={!budgetOnly}
                  onClick={() => setBudgetInUrl(false)}
                >
                  All prices
                </FilterChip>
                <FilterChip
                  pressed={budgetOnly}
                  onClick={() => setBudgetInUrl(true)}
                >
                  Budget-friendly picks
                </FilterChip>
              </div>
              <p className="mb-2 mt-5 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-500">
                Provider profile
              </p>
              <div
                role="group"
                aria-label="Filter by provider profile"
                className="flex flex-wrap gap-2"
              >
                <FilterChip
                  pressed={!profileOnly}
                  onClick={() => setProfileInUrl(false)}
                >
                  All providers
                </FilterChip>
                <FilterChip
                  pressed={profileOnly}
                  onClick={() => setProfileInUrl(true)}
                >
                  Full profile on CampusConnect
                </FilterChip>
              </div>
            </div>
          </div>
        </SectionInner>
      </section>

      <section
        id="results"
        className="flex-1 py-10 sm:py-12"
        aria-live="polite"
        aria-busy={deferredQuery !== query}
      >
        <SectionInner>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-lg font-semibold text-white">
              {filtered.length === listings.length
                ? "All listings"
                : "Matching listings"}
            </h2>
            <p className="text-sm text-zinc-400">
              Showing{" "}
              <span className="font-medium text-zinc-200">
                {filtered.length}
              </span>{" "}
              of {listings.length}
            </p>
          </div>

          {filtered.length === 0 ? (
            listings.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/40 px-6 py-14 text-center">
                <p className="text-base font-medium text-zinc-800 dark:text-zinc-100">
                  No active listings yet.
                </p>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  When students list services, they will appear here. You can be
                  the first.
                </p>
                <Link
                  href="/list-service"
                  className="mt-6 inline-flex h-11 min-h-[2.75rem] items-center justify-center rounded-full bg-indigo-600 px-6 text-sm font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 dark:ring-offset-zinc-950"
                >
                  List a service
                </Link>
              </div>
            ) : (
              <div className="mt-10 rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/40 px-6 py-14 text-center">
                <p className="text-base font-medium text-zinc-800 dark:text-zinc-100">
                  No listings match that search.
                </p>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  Clear the search or pick &ldquo;All&rdquo; to see everything
                  again.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategoryAndUrl("all");
                    setBudgetInUrl(false);
                    setProfileInUrl(false);
                  }}
                  className="mt-6 inline-flex h-11 min-h-[2.75rem] items-center justify-center rounded-full bg-indigo-600 px-6 text-sm font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 dark:ring-offset-zinc-950"
                >
                  Reset filters
                </button>
              </div>
            )
          ) : (
            <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((listing) => (
                <li key={listing.id}>
                  <ServiceListingCard listing={listing} />
                </li>
              ))}
            </ul>
          )}
        </SectionInner>
      </section>
    </>
  );
}
