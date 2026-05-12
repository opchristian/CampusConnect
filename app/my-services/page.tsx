import Link from "next/link";
import type { Metadata } from "next";
import { SectionInner } from "@/components/section-inner";
import { IncomingBookingRequestCard } from "@/components/incoming-booking-request-card";
import { MyServiceCard } from "@/components/my-service-card";
import { SiteHeader } from "@/components/site-header";
import { fetchBookingMessagesByBookingIds } from "@/lib/booking-messages/fetch-booking-messages";
import { fetchIncomingBookingRequests } from "@/lib/my-services/fetch-incoming-booking-requests";
import { fetchMyServicesListings } from "@/lib/my-services/fetch-my-services-listings";
import { fetchProviderProfileFromSupabase } from "@/lib/provider/fetch-provider-profile";
import { formatProviderRatingSummary } from "@/lib/provider/format-provider-rating-summary";
import { getSupabaseAuthUser } from "@/lib/supabase/auth-user";
import {
  textLinkIndigoInlineSm,
  textLinkIndigoSm,
} from "@/lib/ui/text-link-indigo";

export const metadata: Metadata = {
  title: "My services — CampusConnect",
  description:
    "Review your listed campus services — titles, pricing, visibility, and how students reach you.",
};

/** Fresh Supabase-backed list whenever you open this route. */
export const dynamic = "force-dynamic";

/** Primary CTA style kept in sync with header “List a service” for cohesive chrome. */
const listPrimaryButtonClass =
  "inline-flex h-11 min-h-[2.75rem] shrink-0 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100";

export default async function MyServicesPage() {
  /**
   * My Services is scoped to the signed-in user: `service_listings.profile_id` and
   * `booking_requests.provider_profile_id` both equal Supabase Auth `user.id` (same as `profiles.id`).
   */
  const authUser = await getSupabaseAuthUser();
  const providerProfileId = authUser?.id?.trim() ?? "";

  if (!providerProfileId) {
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
                <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-white">
                  My services
                </h1>
              </div>
              <Link href="/browse" className={textLinkIndigoSm}>
                <span aria-hidden>←</span>
                Back to Browse
              </Link>
            </div>
            <div className="rounded-3xl border border-dashed border-zinc-600 bg-zinc-900/40 px-6 py-16 text-center dark:border-zinc-700">
              <p className="text-lg font-medium text-white">
                Sign in required to view your services.
              </p>
              <p className="mt-3 max-w-md mx-auto text-sm leading-relaxed text-zinc-400">
                Manage your listings and incoming booking requests after you sign in with your campus account.
              </p>
              <div className="mt-8">
                <Link
                  href="/sign-in"
                  className={listPrimaryButtonClass + " inline-flex"}
                >
                  Sign in
                </Link>
              </div>
            </div>
          </SectionInner>
        </main>
        <footer className="mt-auto border-t border-zinc-800/80 bg-zinc-900/30 py-8">
          <SectionInner>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <p className="text-sm text-zinc-400">
                Manage how peers find you on CampusConnect.
              </p>
              <Link href="/browse" className={textLinkIndigoInlineSm}>
                Browse marketplace
              </Link>
            </div>
          </SectionInner>
        </footer>
      </div>
    );
  }

  const [listings, incomingRequests, providerProfile] = await Promise.all([
    fetchMyServicesListings(providerProfileId),
    fetchIncomingBookingRequests(providerProfileId),
    fetchProviderProfileFromSupabase(providerProfileId),
  ]);

  const msgByBooking =
    incomingRequests.length > 0
      ? await fetchBookingMessagesByBookingIds(incomingRequests.map((r) => r.id))
      : new Map();

  const providerRatingLine = formatProviderRatingSummary(
    providerProfile?.average_rating ?? null,
    providerProfile?.total_reviews ?? 0,
  );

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
              <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-white">
                My services
              </h1>
              {/* Dashboard lists only rows owned by this Auth user (`profile_id` / `provider_profile_id`). */}
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Your listings and visibility controls appear here — same rhythm as Browse, scoped to your signed-in provider profile.
              </p>
              <p className="mt-2 text-sm font-medium text-amber-700 dark:text-amber-400">
                {providerRatingLine}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/browse" className={textLinkIndigoSm}>
                <span aria-hidden>←</span>
                Back to Browse
              </Link>
              <Link href="/list-service" className={listPrimaryButtonClass}>
                List a service
              </Link>
            </div>
          </div>

          {listings.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-zinc-300 bg-white/60 px-6 py-16 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
              <p className="text-lg font-medium text-zinc-900 dark:text-white">
                You don’t have any services listed yet.
              </p>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                When you publish a listing, it will show here and on Browse.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link href="/browse" className={textLinkIndigoInlineSm}>
                  Explore Browse
                </Link>
                <Link href="/list-service" className={listPrimaryButtonClass}>
                  List your first service
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => (
                <MyServiceCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}

          {/* Incoming requests: only bookings where provider_profile_id matches this signed-in user. */}
          <section
            className="mt-14 border-t border-zinc-200/80 pt-12 dark:border-zinc-800/80"
            aria-labelledby="incoming-requests-heading"
          >
            <h2
              id="incoming-requests-heading"
              className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white"
            >
              Incoming requests
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Students who book from your listings appear here (pending rows from Supabase).
            </p>

            {incomingRequests.length === 0 ? (
              <div className="mt-8 rounded-3xl border border-dashed border-zinc-300 bg-white/60 px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
                <p className="text-base font-medium text-zinc-900 dark:text-white">
                  No booking requests yet.
                </p>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  When someone submits a request from your listing, it will show up in this list.
                </p>
              </div>
            ) : (
              <ul className="mt-8 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 xl:grid-cols-3">
                {incomingRequests.map((req) => (
                  <li key={req.id}>
                    <IncomingBookingRequestCard
                      request={req}
                      viewerProfileId={providerProfileId}
                      messages={msgByBooking.get(req.id) ?? []}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </SectionInner>
      </main>
      <footer className="mt-auto border-t border-zinc-200/80 bg-zinc-100/50 py-8 dark:border-zinc-800/80 dark:bg-zinc-900/30">
        <SectionInner>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Manage how peers find you on CampusConnect.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/browse" className={textLinkIndigoInlineSm}>
                Browse marketplace
              </Link>
              <Link href="/list-service" className={textLinkIndigoInlineSm}>
                List a service
              </Link>
            </div>
          </div>
        </SectionInner>
      </footer>
    </div>
  );
}
