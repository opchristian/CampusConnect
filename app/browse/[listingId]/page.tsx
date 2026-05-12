import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingRequestPanel } from "@/components/booking-request-panel";
import { ProviderPublicReviews } from "@/components/provider-public-reviews";
import { SectionInner } from "@/components/section-inner";
import { SiteHeader } from "@/components/site-header";
import { fetchActiveServiceListingById } from "@/lib/browse/fetch-service-listings";
import { fetchPublicReviewsForProviderProfileId } from "@/lib/provider/fetch-provider-profile";
import { getProviderIdByName } from "@/lib/provider/mock-providers";
import { formatProviderRatingSummary } from "@/lib/provider/format-provider-rating-summary";
import { providerInitials } from "@/lib/provider-initials";
import { getSupabaseAuthUser } from "@/lib/supabase/auth-user";
import { textLinkIndigoInlineSm, textLinkIndigoSm } from "@/lib/ui/text-link-indigo";

type ListingDetailsPageProps = {
  params: Promise<{ listingId: string }>;
};

export async function generateMetadata(
  props: ListingDetailsPageProps,
): Promise<Metadata> {
  const { listingId } = await props.params;
  const listing = await fetchActiveServiceListingById(listingId);
  if (!listing) {
    return {
      title: "Service not found — CampusConnect",
    };
  }
  return {
    title: `${listing.title} — CampusConnect`,
    description: listing.summary,
  };
}

export default async function ListingDetailsPage(props: ListingDetailsPageProps) {
  const { listingId } = await props.params;
  const listing = await fetchActiveServiceListingById(listingId);

  if (!listing) {
    notFound();
  }

  const [reviews, authUser] = await Promise.all([
    fetchPublicReviewsForProviderProfileId(listing.providerProfileId ?? ""),
    getSupabaseAuthUser(),
  ]);
  const meta = authUser?.user_metadata;
  const viewerDisplayName =
    meta &&
    typeof meta === "object" &&
    "full_name" in meta &&
    typeof meta.full_name === "string"
      ? meta.full_name.trim()
      : "";

  const providerPageId =
    (listing.providerRouteSegment != null && listing.providerRouteSegment !== ""
      ? listing.providerRouteSegment
      : null) ??
    (listing.providerProfileId != null && listing.providerProfileId !== ""
      ? listing.providerProfileId
      : null) ??
    getProviderIdByName(listing.provider);

  const providerRatingSummary = formatProviderRatingSummary(
    listing.average_rating,
    listing.total_reviews,
  );

  const viewerAuthId = authUser?.id?.trim() ?? "";
  const listingOwnerId = listing.providerProfileId?.trim() ?? "";
  const isOwnServiceListing =
    viewerAuthId.length > 0 &&
    listingOwnerId.length > 0 &&
    viewerAuthId.toLowerCase() === listingOwnerId.toLowerCase();

  return (
    <div className="flex min-h-full flex-col bg-zinc-950 font-sans text-zinc-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg dark:focus:bg-zinc-900"
      >
        Skip to listing
      </a>
      <SiteHeader activeNav="browse" />
      <main id="main-content" className="flex-1 py-8 sm:py-12">
        <SectionInner>
          <Link href="/browse" className={textLinkIndigoSm}>
            <span aria-hidden>←</span>
            Back to browse
          </Link>

          <section className="mt-5 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                    {listing.category}
                  </span>
                  {listing.peerPriceTag ? (
                    <span className="rounded-full bg-emerald-100/90 px-2.5 py-0.5 text-xs font-medium text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
                      {listing.peerPriceTag}
                    </span>
                  ) : null}
                  {providerPageId ? (
                    <span className="rounded-full bg-violet-100/90 px-2.5 py-0.5 text-xs font-medium text-violet-900 dark:bg-violet-950/50 dark:text-violet-200">
                      Full profile
                    </span>
                  ) : null}
                  <span className="text-xs text-zinc-500 dark:text-zinc-500">
                    {listing.tag}
                  </span>
                </div>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-white">
                  {listing.title}
                </h1>
                <p className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Provided by{" "}
                  {providerPageId ? (
                    <Link
                      href={`/provider/${providerPageId}`}
                      className="font-semibold text-indigo-600 underline-offset-2 transition hover:underline dark:text-indigo-400"
                    >
                      {listing.provider}
                    </Link>
                  ) : (
                    listing.provider
                  )}
                </p>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {listing.summary}
                </p>
              </div>

              <aside className="w-full rounded-2xl border border-zinc-200 bg-zinc-50/80 p-5 sm:max-w-sm dark:border-zinc-800 dark:bg-zinc-950/50">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-sm"
                    aria-hidden
                  >
                    {providerInitials(listing.provider)}
                  </span>
                  <div>
                    <p className="text-sm text-zinc-500 dark:text-zinc-500">
                      Service provider
                    </p>
                    <p className="text-base font-semibold text-zinc-900 dark:text-white">
                      {listing.provider}
                    </p>
                  </div>
                </div>
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-500 dark:text-zinc-500">Price</dt>
                    <dd className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {listing.price}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-500 dark:text-zinc-500">Availability</dt>
                    <dd className="font-medium text-zinc-700 dark:text-zinc-300">
                      {listing.availability}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-500 dark:text-zinc-500">
                      Campus zone / location
                    </dt>
                    <dd className="font-medium text-zinc-700 dark:text-zinc-300">
                      {listing.campusZone ?? "Central campus"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                    <dt className="text-zinc-500 dark:text-zinc-500">Provider rating</dt>
                    <dd className="text-sm font-medium text-amber-700 dark:text-amber-400">
                      {providerRatingSummary}
                    </dd>
                  </div>
                </dl>
                <BookingRequestPanel
                  listingId={listing.id}
                  listingTitle={listing.title}
                  providerRatingSummary={providerRatingSummary}
                  viewerEmail={authUser?.email ?? null}
                  viewerDisplayName={viewerDisplayName || undefined}
                  isOwnServiceListing={isOwnServiceListing}
                />
              </aside>
            </div>

            <section className="mt-8 border-t border-zinc-200 pt-7 dark:border-zinc-800">
              <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-white">
                About this service
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {listing.about ??
                  `${listing.provider} offers ${listing.category.toLowerCase()} support tailored for students. Sessions are coordinated through CampusConnect and adapted to your timeline, goals, and location preferences.`}
              </p>
            </section>
          </section>

          <ProviderPublicReviews reviews={reviews} marginTopClass="mt-8" />
        </SectionInner>
      </main>
      <footer className="border-t border-zinc-200/80 bg-zinc-100/50 py-8 dark:border-zinc-800/80 dark:bg-zinc-900/30">
        <SectionInner>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              CampusConnect helps students find trusted peer services quickly.
            </p>
            <Link href="/browse" className={textLinkIndigoInlineSm}>
              Browse more listings
            </Link>
          </div>
        </SectionInner>
      </footer>
    </div>
  );
}
