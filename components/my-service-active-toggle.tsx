"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setMyServiceListingActive } from "@/app/my-services/actions";

type MyServiceActiveToggleProps = {
  listingId: string;
  /** Must match server `is_active === true` so buttons stay aligned with the badge rules. */
  isActiveTrue: boolean;
};

/**
 * Active/inactive toggle; server updates only rows owned by the signed-in user (`profile_id`).
 */
export function MyServiceActiveToggle({
  listingId,
  isActiveTrue,
}: MyServiceActiveToggleProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function onToggle() {
    setErrorMessage(null);
    startTransition(async () => {
      const result = await setMyServiceListingActive(listingId, !isActiveTrue);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      // Re-fetch Server Components so the badge + button label flip without a manual reload.
      router.refresh();
    });
  }

  const label = isActiveTrue ? "Deactivate" : "Activate";

  return (
    <div className="mt-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={onToggle}
          className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 shadow-sm transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          {pending ? "Updating..." : label}
        </button>
      </div>
      {errorMessage ? (
        <p
          role="alert"
          className="mt-2 text-xs leading-relaxed text-red-700 dark:text-red-300"
        >
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
