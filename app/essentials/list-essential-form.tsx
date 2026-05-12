"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createEssentialListing } from "@/app/essentials/actions";
import { ESSENTIALS_LISTING_TYPES } from "@/lib/essentials/listing-type";
import type { EssentialsKind, EssentialsListingType } from "@/lib/essentials/types";
import { fieldInputClassName } from "@/lib/ui/field-input-class";
import { textLinkIndigoInlineSm, textLinkIndigoSm } from "@/lib/ui/text-link-indigo";

const CONDITIONS = ["", "New", "Like new", "Good", "Used"] as const;

type ListEssentialFormProps = {
  /** Supabase Auth user id — any signed-in user can list (no provider/role gate). */
  viewerUserId: string | null;
};

export function ListEssentialForm({ viewerUserId }: ListEssentialFormProps) {
  const router = useRouter();
  const signedIn = Boolean(viewerUserId?.trim());
  const [itemType, setItemType] = useState<EssentialsKind>("Textbook");
  const [listingType, setListingType] =
    useState<EssentialsListingType>("For Sale");
  const [title, setTitle] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [condition, setCondition] = useState<string>(CONDITIONS[3]);
  const [price, setPrice] = useState("");
  const [campusZone, setCampusZone] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!signedIn) {
      setError("Please sign in before listing an item.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const result = await createEssentialListing({
      itemType,
      item_type: itemType,
      listingType,
      listing_type: listingType,
      title,
      courseCode,
      condition,
      price: listingType === "Free" ? "0" : price,
      campusZone,
      isAvailable,
    });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push("/essentials?listed=1");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-semibold tracking-tight text-white">List an essential</h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">
        Textbooks, calculators, dorm gear, supplies — priced clearly for on-campus pickup.
      </p>

      {!signedIn ? (
        <p className="mt-6 text-sm text-amber-200/90">
          <Link href="/sign-in" className={textLinkIndigoInlineSm}>
            Sign in
          </Link>{" "}
          before listing an item.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Item type
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(
                [
                  ["Textbook", "Textbook"],
                  ["Calculator", "Calculator"],
                  ["Other", "Other"],
                ] as const satisfies ReadonlyArray<readonly [EssentialsKind, string]>
              ).map(([v, label]) => (
                <label
                  key={v}
                  className={
                    "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition " +
                    (itemType === v
                      ? "border-indigo-500 bg-indigo-950/50 text-indigo-200"
                      : "border-zinc-700 text-zinc-400 hover:border-zinc-500")
                  }
                >
                  <input
                    type="radio"
                    name="essential-item-type"
                    value={v}
                    checked={itemType === v}
                    onChange={(e) => {
                      const next = e.target.value;
                      if (next === "Textbook" || next === "Calculator" || next === "Other") {
                        setItemType(next);
                      }
                    }}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Listing type
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {ESSENTIALS_LISTING_TYPES.map((v) => (
                <label
                  key={v}
                  className={
                    "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition " +
                    (listingType === v
                      ? "border-indigo-500 bg-indigo-950/50 text-indigo-200"
                      : "border-zinc-700 text-zinc-400 hover:border-zinc-500")
                  }
                >
                  <input
                    type="radio"
                    name="listingType"
                    value={v}
                    checked={listingType === v}
                    onChange={() => {
                      setListingType(v);
                      if (v === "Free") setPrice("");
                    }}
                    className="sr-only"
                  />
                  {v}
                </label>
              ))}
            </div>
            {itemType === "Calculator" ? (
              <p className="mt-2 text-xs leading-relaxed text-zinc-500">
                Shows like{" "}
                <span className="text-zinc-400">
                  TI-84 Calculator — For Rent — $5/day
                </span>
                ,{" "}
                <span className="text-zinc-400">
                  TI-84 Calculator — For Sale — $25
                </span>
                , or{" "}
                <span className="text-zinc-400">TI-84 Calculator — Free</span>
                .
              </p>
            ) : null}
          </fieldset>

          <div>
            <label
              htmlFor="essential-title"
              className="text-xs font-semibold uppercase tracking-wide text-zinc-500"
            >
              Title <span className="text-red-400">*</span>
            </label>
            <input
              id="essential-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`mt-1.5 ${fieldInputClassName}`}
              placeholder={
                itemType === "Calculator"
                  ? "e.g. TI-84 Plus CE calculator"
                  : "e.g. BIO201 lab manual bundle, TI-84 Plus CE"
              }
            />
          </div>

          <div>
            <label
              htmlFor="essential-course"
              className="text-xs font-semibold uppercase tracking-wide text-zinc-500"
            >
              Course code <span className="text-zinc-600">(optional)</span>
            </label>
            <input
              id="essential-course"
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              className={`mt-1.5 ${fieldInputClassName}`}
              placeholder="e.g. CS231, MA160 — leave blank for general gear"
            />
          </div>

          <div>
            <label
              htmlFor="essential-condition"
              className="text-xs font-semibold uppercase tracking-wide text-zinc-500"
            >
              Condition <span className="text-zinc-600">(optional)</span>
            </label>
            <select
              id="essential-condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className={`mt-1.5 ${fieldInputClassName}`}
            >
              {CONDITIONS.map((c) => (
                <option key={c || "unset"} value={c}>
                  {c || "— Prefer not to say —"}
                </option>
              ))}
            </select>
          </div>

          {listingType !== "Free" ? (
            <div>
              <label
                htmlFor="essential-price"
                className="text-xs font-semibold uppercase tracking-wide text-zinc-500"
              >
                {listingType === "For Rent" ? (
                  <>
                    Rental price per day (USD) <span className="text-red-400">*</span>
                  </>
                ) : (
                  <>
                    Price (USD) <span className="text-red-400">*</span>
                  </>
                )}
              </label>
              <input
                id="essential-price"
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={`mt-1.5 ${fieldInputClassName}`}
                placeholder={
                  itemType === "Calculator" && listingType === "For Rent"
                    ? "e.g. 5 ($5/day)"
                    : itemType === "Calculator" && listingType === "For Sale"
                      ? "e.g. 25"
                      : listingType === "For Rent"
                        ? "e.g. 4.50 ($4.50/day)"
                        : "e.g. 24 or 24.50"
                }
              />
              {listingType === "For Rent" ? (
                <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                  Stored in the same price field; Browse shows{" "}
                  <span className="text-zinc-400">$X/day</span>.
                </p>
              ) : null}
            </div>
          ) : (
            <p className="text-xs leading-relaxed text-zinc-500">
              This listing is saved as <span className="font-medium text-zinc-300">Free</span> with
              price <span className="font-medium text-zinc-300">0</span> in the database — no price
              field needed.
            </p>
          )}

          <div>
            <label
              htmlFor="essential-zone"
              className="text-xs font-semibold uppercase tracking-wide text-zinc-500"
            >
              Campus zone / pickup <span className="text-zinc-600">(optional)</span>
            </label>
            <input
              id="essential-zone"
              value={campusZone}
              onChange={(e) => setCampusZone(e.target.value)}
              className={`mt-1.5 ${fieldInputClassName}`}
              placeholder="e.g. North quad, STEM lounge"
            />
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-3 text-sm">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-zinc-600 text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
            />
            <span className="text-zinc-200">
              <span className="font-medium">List as available now</span>
              <span className="mt-1 block text-xs leading-relaxed text-zinc-500">
                Uncheck if you&apos;re reserving the item or want to pause showing it in Browse.
              </span>
            </span>
          </label>

          {error ? (
            <p role="alert" className="text-sm text-red-300">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Saving…" : "List item"}
          </button>
        </form>
      )}

      <p className="mt-8 text-sm text-zinc-500">
        <Link href="/essentials" className={textLinkIndigoSm}>
          ← Back to essentials
        </Link>
      </p>
    </div>
  );
}
