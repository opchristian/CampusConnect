import Link from "next/link";
import { MyServiceActiveToggle } from "@/components/my-service-active-toggle";
import type { MyServicesListingRow } from "@/lib/my-services/fetch-my-services-listings";

type MyServiceCardProps = {
  listing: MyServicesListingRow;
};

/** Dashboard card — layout tokens align with `ServiceListingCard` / browse surfaces. */
export function MyServiceCard({ listing }: MyServiceCardProps) {
  const active = listing.is_active === true;
  const inactive = listing.is_active === false;
  const statusLabel = active ? "Active" : inactive ? "Inactive" : "Unknown";
  const campus = listing.campus_zone?.trim() ? listing.campus_zone : "—";
  const contact = listing.contact_preference?.trim() ? listing.contact_preference : "—";

  return (
    <article className="flex h-full flex-col rounded-2xl border border-zinc-800 bg-zinc-950/50 p-5 shadow-sm transition hover:border-indigo-500/30 hover:shadow-md">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
          {listing.category}
        </span>
        <span
          className={
            active
              ? "rounded-full bg-emerald-100/90 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
              : inactive
                ? "rounded-full bg-zinc-200/90 px-2.5 py-0.5 text-xs font-semibold text-zinc-800 dark:bg-zinc-700/80 dark:text-zinc-200"
                : "rounded-full bg-amber-100/90 px-2.5 py-0.5 text-xs font-semibold text-amber-950 dark:bg-amber-950/40 dark:text-amber-200"
          }
        >
          {statusLabel}
        </span>
      </div>

      <h2 className="mt-3 text-base font-semibold leading-snug text-zinc-900 dark:text-white">
        <Link
          href={`/browse/${listing.id}`}
          className="rounded-sm outline-none transition hover:text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:hover:text-indigo-300"
        >
          {listing.title}
        </Link>
      </h2>

      <dl className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-500">
            Price
          </dt>
          <dd className="mt-0.5 font-semibold text-zinc-900 dark:text-white">{listing.price}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-500">
            Campus zone
          </dt>
          <dd className="mt-0.5 text-zinc-700 dark:text-zinc-300">{campus}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-500">
            Contact preference
          </dt>
          <dd className="mt-0.5 text-zinc-700 dark:text-zinc-300">{contact}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-500">
            Summary
          </dt>
          <dd className="mt-0.5 leading-relaxed text-zinc-600 dark:text-zinc-400">
            {listing.summary}
          </dd>
        </div>
      </dl>

      <MyServiceActiveToggle
        listingId={listing.id}
        isActiveTrue={listing.is_active === true}
      />
    </article>
  );
}
