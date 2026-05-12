import Link from "next/link";
import { EssentialsListingRequestCta } from "@/components/essentials-listing-request-cta";
import { essentialsPickupLineFromRow } from "@/lib/essentials/pickup-display";
import { providerInitials } from "@/lib/provider-initials";
import type { EssentialsKind, EssentialsListing, EssentialsListingType } from "@/lib/essentials/types";
import { cardPrimaryCtaFlushClass } from "@/lib/ui/card-primary-cta-class";

const ITEM_TYPE_LABEL: Record<EssentialsKind, string> = {
  Textbook: "Textbook",
  Calculator: "Calculator",
  Other: "Other",
};

const ITEM_TYPE_ICON: Record<EssentialsKind, string> = {
  Textbook: "📖",
  Calculator: "🧮",
  Other: "🎒",
};

function listingTypeChipClasses(t: EssentialsListingType): string {
  switch (t) {
    case "Free":
      return "rounded-full bg-emerald-950/70 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-700/60";
    case "For Rent":
      return "rounded-full bg-violet-950/70 px-2.5 py-0.5 text-xs font-semibold text-violet-200 ring-1 ring-violet-700/60";
    default:
      return "rounded-full bg-slate-700/90 px-2.5 py-0.5 text-xs font-semibold text-slate-100 ring-1 ring-slate-600";
  }
}

type EssentialsListingCardProps = {
  item: EssentialsListing;
  /** Signed-in user's `profiles.id` when available (from auth). */
  viewerProfileId?: string | null;
};

export function EssentialsListingCard({
  item,
  viewerProfileId,
}: EssentialsListingCardProps) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-zinc-800 bg-zinc-950/50 p-5 shadow-sm transition hover:border-indigo-500/30 hover:shadow-md">
      <div className="flex items-start gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-sm"
          aria-hidden
        >
          {providerInitials(item.sellerDisplayName)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1 rounded-full bg-amber-100/90 px-2.5 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
              title={ITEM_TYPE_LABEL[item.itemType]}
            >
              <span aria-hidden>{ITEM_TYPE_ICON[item.itemType]}</span>
              {ITEM_TYPE_LABEL[item.itemType]}
            </span>
            <span className={listingTypeChipClasses(item.listingType)}>
              {item.listingType}
            </span>
            {item.courseCode ? (
              <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-300">
                {item.courseCode}
              </span>
            ) : null}
            {!item.isAvailable ? (
              <span className="rounded-full bg-zinc-700 px-2.5 py-0.5 text-xs font-semibold tracking-wide text-zinc-300 uppercase">
                Hidden / sold
              </span>
            ) : null}
          </div>
          <p className="sr-only">
            {item.listingType === "Free"
              ? `${item.title} — Free`
              : `${item.title} — ${item.listingType}${item.priceLabel ? ` — ${item.priceLabel}` : ""}`}
          </p>
          <div className="mt-2 text-base leading-snug text-white">
            <span className="font-semibold">{item.title}</span>
            <span className="font-normal text-zinc-500"> — </span>
            {item.listingType === "Free" ? (
              <span className="font-semibold text-emerald-200">Free</span>
            ) : (
              <>
                <span className="text-zinc-200">{item.listingType}</span>
                {item.priceLabel ? (
                  <>
                    <span className="font-normal text-zinc-500"> — </span>
                    <span className="font-semibold text-emerald-200">{item.priceLabel}</span>
                  </>
                ) : null}
              </>
            )}
          </div>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            from {item.sellerDisplayName}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 dark:text-zinc-500">
        {item.condition ? (
          <span className="font-medium text-zinc-400">{item.condition}</span>
        ) : (
          <span className="text-zinc-600">Condition not stated</span>
        )}
        <span aria-hidden className="text-zinc-600">
          ·
        </span>
        <span>{essentialsPickupLineFromRow(item.campusZone)}</span>
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <EssentialsListingRequestCta item={item} viewerProfileId={viewerProfileId ?? null} />
        <Link
          href={`/provider/${encodeURIComponent(item.sellerId)}`}
          className={`${cardPrimaryCtaFlushClass}`}
          title="Their public CampusConnect profile (services and reviews, if any)"
        >
          View CampusConnect profile
        </Link>
      </div>
    </article>
  );
}
