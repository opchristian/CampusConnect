import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setEssentialListingAvailable } from "@/app/essentials/actions";
import { essentialsPickupLineFromRow } from "@/lib/essentials/pickup-display";
import type { EssentialsKind, EssentialsListing } from "@/lib/essentials/types";
import { textLinkIndigoSm } from "@/lib/ui/text-link-indigo";

const ITEM_TYPE_LABEL: Record<EssentialsKind, string> = {
  Textbook: "Textbook",
  Calculator: "Calculator",
  Other: "Other",
};

type EssentialsMyListingsProps = {
  listings: EssentialsListing[];
};

/** “Your listings” — only mount from parent when the viewer is signed in; rows are `seller_id = auth.uid()`. */
export function EssentialsMyListings({ listings }: EssentialsMyListingsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <>
      <h2
        id="essentials-mine-heading"
        className="text-sm font-semibold text-white"
      >
        Your listings
      </h2>
      <p className="mt-1 text-xs text-zinc-400">
        Pickup matches the <span className="font-medium text-zinc-300">campus_zone</span> value
        saved with each listing — the same field as on the cards below.
      </p>
      {listings.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500">
          Nothing here yet.{" "}
          <Link href="/essentials/new" className={textLinkIndigoSm}>
            List an item
          </Link>
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {listings.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-2 rounded-xl border border-zinc-800 bg-zinc-950/50 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-[0.65rem] font-medium text-indigo-400">
                  {ITEM_TYPE_LABEL[item.itemType]}
                  {item.courseCode ? ` · ${item.courseCode}` : ""}
                  {" · "}
                  {item.listingType}
                </p>
                <p className="truncate text-sm font-medium text-white">
                  {item.title}
                </p>
                <p className="text-[0.65rem] text-zinc-500">
                  {item.isAvailable ? (
                    <span className="text-emerald-400">Available</span>
                  ) : (
                    <span className="text-zinc-400">Unavailable / sold</span>
                  )}
                  {item.listingType !== "Free" && item.priceLabel ? (
                    <>
                      {" "}
                      · {item.priceLabel}
                    </>
                  ) : null}
                </p>
                <p className="mt-0.5 text-[0.65rem] text-zinc-500">
                  {essentialsPickupLineFromRow(item.campusZone)}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                {item.isAvailable ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => {
                      startTransition(async () => {
                        const r = await setEssentialListingAvailable({
                          listingId: item.id,
                          isAvailable: false,
                        });
                        if (r.ok) router.refresh();
                      });
                    }}
                    className="rounded-full border border-zinc-600 px-2.5 py-1 text-[0.65rem] font-semibold text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-50"
                  >
                    Mark unavailable / sold
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => {
                      startTransition(async () => {
                        const r = await setEssentialListingAvailable({
                          listingId: item.id,
                          isAvailable: true,
                        });
                        if (r.ok) router.refresh();
                      });
                    }}
                    className="rounded-full bg-indigo-600 px-2.5 py-1 text-[0.65rem] font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
                  >
                    Mark available again
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-xs text-zinc-500">
        <Link href="/essentials/new" className={textLinkIndigoSm}>
          List another item
        </Link>
      </p>
    </>
  );
}
