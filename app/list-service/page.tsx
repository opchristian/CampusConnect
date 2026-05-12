import Link from "next/link";
import type { Metadata } from "next";
import { SectionInner } from "@/components/section-inner";
import { SiteHeader } from "@/components/site-header";
import { getSupabaseAuthUser } from "@/lib/supabase/auth-user";
import { textLinkIndigoInlineSm, textLinkIndigoSm } from "@/lib/ui/text-link-indigo";
import { ListServiceForm } from "./list-service-form";

export const metadata: Metadata = {
  title: "List a service — CampusConnect",
  description:
    "List tutoring, design, tech help, and more with clear, student-friendly pricing. Help peers on campus find you through CampusConnect.",
};

export default async function ListServicePage() {
  const authUser = await getSupabaseAuthUser();

  return (
    <div className="flex min-h-full flex-col bg-zinc-950 font-sans text-zinc-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg dark:focus:bg-zinc-900"
      >
        Skip to form
      </a>
      <SiteHeader />
      <main id="main-content" className="flex-1 py-8 sm:py-12">
        <SectionInner>
          <div className="mb-6">
            <Link href="/browse" className={textLinkIndigoSm}>
              <span aria-hidden>←</span>
              Back to browse
            </Link>
          </div>
          <ListServiceForm viewerEmail={authUser?.email ?? null} />
        </SectionInner>
      </main>
      <footer className="mt-auto border-t border-zinc-200/80 bg-zinc-100/50 py-8 dark:border-zinc-800/80 dark:bg-zinc-900/30">
        <SectionInner>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              CampusConnect helps students turn skills into trusted campus gigs.
            </p>
            <Link href="/browse" className={textLinkIndigoInlineSm}>
              Browse existing services
            </Link>
          </div>
        </SectionInner>
      </footer>
    </div>
  );
}
