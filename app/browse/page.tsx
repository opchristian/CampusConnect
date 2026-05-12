import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";

/** Always run the Supabase-backed list on request (avoid stale empty shell). */
export const dynamic = "force-dynamic";
import { SectionInner } from "@/components/section-inner";
import { SiteHeader } from "@/components/site-header";
import { fetchActiveServiceListings } from "@/lib/browse/fetch-service-listings";
import { textLinkIndigoSm } from "@/lib/ui/text-link-indigo";
import { BrowseServicesClient } from "./browse-services-client";

export const metadata: Metadata = {
  title: "Browse services — CampusConnect",
  description:
    "Search peer services on campus, open full provider profiles, and filter by category, budget-friendly picks, or providers with a CampusConnect profile.",
};

export default function BrowseServicesPage() {
  return (
    <div className="flex min-h-full flex-col bg-zinc-950 font-sans text-zinc-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-zinc-900 focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Skip to main content
      </a>
      <SiteHeader activeNav="browse" />
      <main id="main-content" className="flex flex-1 flex-col">
        <Suspense fallback={<BrowsePageSuspenseFallback />}>
          <BrowseListingsWithData />
        </Suspense>
      </main>
      <footer
        className="mt-auto border-t border-zinc-800/80 bg-zinc-900/30 py-8"
        role="contentinfo"
      >
        <SectionInner>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-sm text-zinc-400">
              Listings are loaded from your CampusConnect database.
            </p>
            <Link href="/" className={textLinkIndigoSm}>
              <span aria-hidden>←</span>
              Back to home
            </Link>
          </div>
        </SectionInner>
      </footer>
    </div>
  );
}

async function BrowseListingsWithData() {
  const listings = await fetchActiveServiceListings();
  return <BrowseServicesClient listings={listings} />;
}

function BrowsePageSuspenseFallback() {
  return (
    <>
      <section className="border-b border-zinc-800/80 bg-zinc-900/40 py-10">
        <SectionInner>
          <div className="h-4 w-40 animate-pulse rounded bg-zinc-800" />
          <div className="mt-4 h-9 max-w-xl animate-pulse rounded-lg bg-zinc-800" />
          <div className="mt-2 h-4 max-w-lg animate-pulse rounded bg-zinc-800" />
        </SectionInner>
      </section>
      <section className="border-b border-zinc-800/80 py-8">
        <SectionInner>
          <div className="h-12 max-w-md animate-pulse rounded-2xl bg-zinc-800" />
          <div className="mt-4 flex flex-wrap gap-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="h-9 w-20 animate-pulse rounded-full bg-zinc-800"
              />
            ))}
          </div>
        </SectionInner>
      </section>
      <section className="py-10">
        <SectionInner>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl bg-zinc-800"
              />
            ))}
          </div>
        </SectionInner>
      </section>
    </>
  );
}
