import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionInner } from "@/components/section-inner";
import { SiteHeader } from "@/components/site-header";
import {
  fetchEssentialsBrowseListings,
  fetchSellerEssentialsListings,
} from "@/lib/essentials/fetch-essentials-listings";
import { getSupabaseAuthUser } from "@/lib/supabase/auth-user";
import { getSupabaseServer } from "@/lib/supabase/server";
import { textLinkIndigoSm } from "@/lib/ui/text-link-indigo";
import { EssentialsClient } from "./essentials-client";

export const metadata: Metadata = {
  title: "Academic essentials — CampusConnect",
  description:
    "Find textbooks and calculators from peers — list and browse on campus.",
};

/** Browse list comes from Supabase; avoid cached empty shells after new listings. */
export const dynamic = "force-dynamic";

export default async function EssentialsPage() {
  const supabase = await getSupabaseServer();
  const authUser = await getSupabaseAuthUser();
  const viewerId = authUser?.id?.trim() ?? null;

  const listings = await fetchEssentialsBrowseListings(supabase);

  const myListings =
    viewerId != null ? await fetchSellerEssentialsListings(supabase, viewerId) : [];

  return (
    <div className="flex min-h-full flex-col bg-zinc-950 font-sans text-zinc-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg dark:focus:bg-zinc-900"
      >
        Skip to main content
      </a>
      <SiteHeader activeNav="essentials" />
      <main id="main-content" className="flex flex-1 flex-col">
        <Suspense
          fallback={
            <SectionInner>
              <p
                className="py-24 text-center text-sm font-medium text-zinc-400"
                role="status"
                aria-live="polite"
              >
                Loading essentials...
              </p>
            </SectionInner>
          }
        >
          <EssentialsClient
            listings={listings}
            myListings={myListings}
            viewerProfileId={viewerId}
          />
        </Suspense>
      </main>
      <footer
        className="mt-auto border-t border-zinc-200/80 bg-zinc-100/50 py-8 dark:border-zinc-800/80 dark:bg-zinc-900/30"
        role="contentinfo"
      >
        <SectionInner>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Meet in public campus spots for pickups. Essentials are peer-to-peer —
              CampusConnect does not process textbook payments.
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
