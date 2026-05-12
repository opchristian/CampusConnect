import Link from "next/link";
import { getProviderIdByName } from "@/lib/provider/mock-providers";
import { formatProviderRatingSummary } from "@/lib/provider/format-provider-rating-summary";
import { providerInitials } from "@/lib/provider-initials";
import { cardPrimaryCtaClass } from "@/lib/ui/card-primary-cta-class";
import type { ServiceListing } from "@/lib/browse/types";

type ServiceListingCardProps = {
  listing: ServiceListing;
};

/** Match `/provider/[providerId]` — slug/segment from joined profile, FK, or legacy mock lookup. */
function resolveProviderRouteSegment(listing: ServiceListing) {
  return (
    (listing.providerRouteSegment != null && listing.providerRouteSegment !== ""
      ? listing.providerRouteSegment
      : null) ??
    (listing.providerProfileId != null && listing.providerProfileId !== ""
      ? listing.providerProfileId
      : null) ??
    getProviderIdByName(listing.provider) ??
    null
  );
}

export function ServiceListingCard({ listing }: ServiceListingCardProps) {
  const providerId = resolveProviderRouteSegment(listing);
  return (
    <article className="flex h-full flex-col rounded-2xl border border-zinc-800 bg-zinc-950/50 p-5 shadow-sm transition hover:border-indigo-500/30 hover:shadow-md">
      <div className="flex items-start gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-sm"
          aria-hidden
        >
          {providerInitials(listing.provider)}
        </span>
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
            {providerId ? (
              <span className="rounded-full bg-violet-100/90 px-2.5 py-0.5 text-xs font-medium text-violet-900 dark:bg-violet-950/50 dark:text-violet-200">
                Full profile
              </span>
            ) : null}
          </div>
          <h3 className="mt-2 text-base font-semibold leading-snug text-zinc-900 dark:text-white">
            <Link
              href={`/browse/${listing.id}`}
              className="rounded-sm outline-none transition hover:text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:hover:text-indigo-300"
            >
              {listing.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
            with{" "}
            {providerId ? (
              <Link
                href={`/provider/${providerId}`}
                className="font-medium text-indigo-600 underline-offset-2 transition hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:text-indigo-400"
              >
                {listing.provider}
              </Link>
            ) : (
              listing.provider
            )}
          </p>
          <p className="mt-1 text-sm font-medium text-amber-700 dark:text-amber-400">
            {formatProviderRatingSummary(listing.average_rating, listing.total_reviews)}
          </p>
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        {listing.summary}
      </p>
      {listing.campusZone ? (
        <p className="mt-2 text-xs font-medium text-zinc-500 dark:text-zinc-500">
          Near {listing.campusZone}
        </p>
      ) : null}
      <p className="mt-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        {listing.price}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 dark:text-zinc-500">
        <span>{listing.tag}</span>
        <span aria-hidden className="text-zinc-300 dark:text-zinc-600">
          ·
        </span>
        <span className="font-medium text-zinc-600 dark:text-zinc-400">
          {listing.availability}
        </span>
      </div>
      <Link href={`/browse/${listing.id}`} className={cardPrimaryCtaClass}>
        View details
      </Link>
    </article>
  );
}
