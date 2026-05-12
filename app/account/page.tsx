import Link from "next/link";
import type { Metadata } from "next";
import { AccountProfilePanel } from "@/components/account-profile-panel";
import { SectionInner } from "@/components/section-inner";
import { SiteHeader } from "@/components/site-header";
import { fetchMyAccountProfile } from "@/lib/account/fetch-my-account-profile";
import { getSupabaseAuthUser } from "@/lib/supabase/auth-user";
import {
  textLinkIndigoInlineSm,
  textLinkIndigoSm,
} from "@/lib/ui/text-link-indigo";

export const metadata: Metadata = {
  title: "Account — CampusConnect",
  description:
    "View your CampusConnect profile — name, email, campus zone, and account details.",
};

/** Profile rows reflect Supabase after edits (`revalidatePath` in update action). */
export const dynamic = "force-dynamic";

const listPrimaryButtonClass =
  "inline-flex h-11 min-h-[2.75rem] shrink-0 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100";

/**
 * `/account` — signed-in profile hub backed by `public.profiles` (same `id` as Supabase Auth).
 * Navbar “Account” links here; editable fields are scoped to the session user via `updateMyProfileAction`.
 */
export default async function AccountPage() {
  const authUser = await getSupabaseAuthUser();
  const authId = authUser?.id?.trim() ?? "";

  if (!authId) {
    return (
      <div className="flex min-h-full flex-col bg-zinc-950 font-sans text-zinc-50">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg dark:focus:bg-zinc-900"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1 py-8 sm:py-12">
          <SectionInner>
            <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Account
                </h1>
              </div>
              <Link href="/browse" className={textLinkIndigoSm}>
                <span aria-hidden>←</span>
                Back to Browse
              </Link>
            </div>
            <div className="rounded-3xl border border-dashed border-zinc-600 bg-zinc-900/40 px-6 py-16 text-center dark:border-zinc-700">
              <p className="text-lg font-medium text-white">Sign in required</p>
              <p className="mt-3 mx-auto max-w-md text-sm leading-relaxed text-zinc-400">
                Sign in to view your CampusConnect profile and account details.
              </p>
              <div className="mt-8">
                <Link href="/sign-in" className={listPrimaryButtonClass + " inline-flex"}>
                  Sign in
                </Link>
              </div>
            </div>
          </SectionInner>
        </main>
        <footer className="mt-auto border-t border-zinc-800/80 bg-zinc-900/30 py-8">
          <SectionInner>
            <Link href="/browse" className={textLinkIndigoInlineSm}>
              Browse marketplace
            </Link>
          </SectionInner>
        </footer>
      </div>
    );
  }

  const loaded = await fetchMyAccountProfile(authId);

  return (
    <div className="flex min-h-full flex-col bg-zinc-950 font-sans text-zinc-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg dark:focus:bg-zinc-900"
      >
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content" className="flex-1 py-8 sm:py-12">
        <SectionInner>
          <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Account
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
                Your CampusConnect profile matches your sign-in identity. Use this hub to confirm
                what peers and providers see where your name and campus zone appear.
              </p>
            </div>
            <Link href="/browse" className={textLinkIndigoSm}>
              <span aria-hidden>←</span>
              Back to Browse
            </Link>
          </div>

          {!loaded.ok ? (
            <div
              role="alert"
              className="rounded-3xl border border-red-900/50 bg-red-950/30 px-6 py-8 text-sm text-red-100"
            >
              {loaded.error}
            </div>
          ) : (
            <AccountProfilePanel profile={loaded.profile} />
          )}
        </SectionInner>
      </main>
      <footer className="mt-auto border-t border-zinc-800/80 bg-zinc-900/30 py-8">
        <SectionInner>
          <div className="flex flex-wrap gap-4">
            <Link href="/browse" className={textLinkIndigoInlineSm}>
              Browse marketplace
            </Link>
            <Link href="/my-requests" className={textLinkIndigoInlineSm}>
              My requests
            </Link>
            <Link href="/my-services" className={textLinkIndigoInlineSm}>
              My services
            </Link>
            <Link href="/list-service" className={textLinkIndigoInlineSm}>
              List a service
            </Link>
          </div>
        </SectionInner>
      </footer>
    </div>
  );
}
