import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProviderPublicReviews } from "@/components/provider-public-reviews";
import { SectionInner } from "@/components/section-inner";
import { ServiceListingCard } from "@/components/service-listing-card";
import { SiteHeader } from "@/components/site-header";
import { fetchActiveServiceListingsByProviderProfileId } from "@/lib/browse/fetch-service-listings";
import {
  fetchProviderProfileFromSupabase,
  fetchPublicReviewsForProviderProfileId,
} from "@/lib/provider/fetch-provider-profile";
import { formatProviderRatingSummary } from "@/lib/provider/format-provider-rating-summary";
import { getMockProviderProfile } from "@/lib/provider/mock-providers";
import type { ProviderProfile } from "@/lib/provider/types";
import { providerInitials } from "@/lib/provider-initials";
import { textLinkIndigoInlineSm, textLinkIndigoSm } from "@/lib/ui/text-link-indigo";

type ProviderProfilePageProps = {
  params: Promise<{ providerId: string }>;
};

/** Allow `/provider/[uuid]` from Essentials seller links when the full `profiles` row is unavailable (avoids hard 404). */
const PROFILE_ID_UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function minimalProviderProfileForEssentialsSeller(
  routeSegment: string,
): ProviderProfile {
  const id = routeSegment.trim();
  return {
    id,
    profilesId: id,
    name: "Campus student",
    category: "Tutoring",
    bio: "This CampusConnect member may only appear from an Essentials listing right now, or their full profile could not be loaded. Coordinate using the pickup zone on their item.",
    campusZone: "On campus",
    average_rating: null,
    total_reviews: 0,
  };
}

async function resolveProviderProfile(routeSegment: string) {
  const seg = routeSegment.trim();
  const fromDb = await fetchProviderProfileFromSupabase(seg);
  if (fromDb) return fromDb;
  const mock = getMockProviderProfile(seg);
  if (mock) return mock;
  if (PROFILE_ID_UUID_RE.test(seg)) return minimalProviderProfileForEssentialsSeller(seg);
  return null;
}

export async function generateMetadata(
  props: ProviderProfilePageProps,
): Promise<Metadata> {
  const { providerId } = await props.params;
  const profile = await resolveProviderProfile(providerId);
  if (!profile) {
    return { title: "Provider not found — CampusConnect" };
  }
  return {
    title: `${profile.name} — CampusConnect`,
    description: profile.bio,
  };
}

export default async function ProviderProfilePage(
  props: ProviderProfilePageProps,
) {
  const { providerId } = await props.params;
  const profile = await resolveProviderProfile(providerId);

  if (!profile) {
    notFound();
  }

  const [services, reviews] = await Promise.all([
    fetchActiveServiceListingsByProviderProfileId(profile.profilesId),
    fetchPublicReviewsForProviderProfileId(profile.profilesId),
  ]);
  const ratingSummary = formatProviderRatingSummary(
    profile.average_rating,
    profile.total_reviews,
  );

  return (
    <div className="flex min-h-full flex-col bg-zinc-950 font-sans text-zinc-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg dark:focus:bg-zinc-900"
      >
        Skip to profile
      </a>
      <SiteHeader activeNav="browse" />
      <main id="main-content" className="flex-1 py-8 sm:py-12">
        <SectionInner>
          <Link href="/browse" className={textLinkIndigoSm}>
            <span aria-hidden>←</span>
            Back to browse
          </Link>

          {/* Top card: name + avatar + trust */}
          <div className="mt-5 overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
            <div
              aria-hidden
              className="h-20 bg-[radial-gradient(ellipse_90%_120%_at_30%_0%,rgba(99,102,241,0.2),transparent)] sm:h-24 dark:bg-[radial-gradient(ellipse_90%_120%_at_30%_0%,rgba(129,140,248,0.16),transparent)]"
            />
            <div className="relative -mt-12 flex flex-col gap-6 px-5 pb-7 pt-0 sm:px-8 sm:pb-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:gap-8">
                <div
                  className="flex h-[5.5rem] w-[5.5rem] shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-linear-to-br from-indigo-500 to-violet-600 text-2xl font-bold tracking-tight text-white shadow-md shadow-indigo-600/30 dark:border-zinc-900 sm:h-28 sm:w-28 sm:text-3xl"
                  role="img"
                  aria-label={`Avatar: initials for ${profile.name}`}
                >
                  {providerInitials(profile.name)}
                </div>
                <div className="min-w-0 flex-1 sm:pb-0.5">
                  <p className="text-xs font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
                    Service provider
                  </p>
                  <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance text-zinc-900 sm:text-4xl dark:text-white">
                    {profile.name}
                  </h1>
                  <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-500">
                    Peer on CampusConnect — book and message in one place.
                  </p>
                  <p className="mt-2 text-sm font-medium text-amber-700 dark:text-amber-400">
                    {ratingSummary}
                  </p>
                </div>
                <p className="shrink-0 self-start rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700 sm:self-end dark:bg-zinc-800 dark:text-zinc-300">
                  Verified student
                </p>
              </div>
            </div>
          </div>

          {/* At a glance: category, rating, zone */}
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-500">
                Category
              </p>
              <p className="mt-1.5 text-lg font-semibold text-zinc-900 dark:text-white">
                {profile.category}
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-500">
                Rating
              </p>
              <p
                className="mt-1.5 text-lg font-semibold tabular-nums text-amber-700 dark:text-amber-400"
                aria-label={ratingSummary}
              >
                {ratingSummary}
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50 sm:col-span-1">
              <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-500">
                Campus zone
              </p>
              <p className="mt-1.5 text-base font-medium leading-snug text-zinc-800 dark:text-zinc-200">
                {profile.campusZone}
              </p>
            </div>
          </div>

          {/* Bio */}
          <section
            className="mt-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/50"
            aria-labelledby="about-heading"
          >
            <h2
              id="about-heading"
              className="text-sm font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400"
            >
              About
            </h2>
            <p className="mt-3 text-base leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
              {profile.bio}
            </p>
          </section>

          <ProviderPublicReviews reviews={reviews} />

          {/* Services */}
          <section
            className="mt-8"
            aria-labelledby="services-heading"
          >
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
              <h2
                id="services-heading"
                className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white"
              >
                Services offered
              </h2>
              {services.length > 0 ? (
                <p className="text-sm text-zinc-500 dark:text-zinc-500">
                  {services.length}{" "}
                  {services.length === 1 ? "listing" : "listings"} live on
                  CampusConnect
                </p>
              ) : null}
            </div>
            {services.length > 0 ? (
              <p className="mt-1 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
                Tap a service to see price, availability, and full details.
              </p>
            ) : null}

            {services.length > 0 ? (
              <ul className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5">
                {services.map((listing) => (
                  <li key={listing.id}>
                    <ServiceListingCard listing={listing} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/80 px-4 py-8 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/30 dark:text-zinc-400">
                No public listings right now. Check back soon or start a
                conversation from a past booking.
              </p>
            )}
          </section>
        </SectionInner>
      </main>
      <footer className="mt-auto border-t border-zinc-200/80 bg-zinc-100/50 py-8 dark:border-zinc-800/80 dark:bg-zinc-900/30">
        <SectionInner>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Book on campus, stay in the official thread — that&apos;s the
              CampusConnect way.
            </p>
            <Link href="/list-service" className={textLinkIndigoInlineSm}>
              List your own service
            </Link>
          </div>
        </SectionInner>
      </footer>
    </div>
  );
}
