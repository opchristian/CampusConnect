"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ALL_SERVICE_CATEGORIES } from "@/lib/browse/categories";
import { textLinkIndigoInlineSm } from "@/lib/ui/text-link-indigo";
import { createServiceListing } from "./actions";

type ContactPreference = "CampusConnect chat" | "Email" | "Phone";

type FormValues = {
  serviceTitle: string;
  category: string;
  price: string;
  availability: string;
  campusZone: string;
  summary: string;
  contactPreference: ContactPreference;
};

const INITIAL_FORM: FormValues = {
  serviceTitle: "",
  category: "",
  price: "",
  availability: "",
  campusZone: "",
  summary: "",
  contactPreference: "CampusConnect chat",
};

type ListServiceFormProps = {
  /** From SSR (`getSupabaseAuthUser`). Used to gate submit — listing ownership is enforced again in the Server Action via cookies. */
  viewerEmail: string | null;
};

export function ListServiceForm({ viewerEmail }: ListServiceFormProps) {
  const router = useRouter();
  const signedIn = Boolean(viewerEmail?.trim());
  const [values, setValues] = useState<FormValues>(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** Server / network error message from `createServiceListing`. */
  const [submitError, setSubmitError] = useState<string | null>(null);

  /** Client-side gates: required fields for Supabase insert (availability is UI-only until we add a column). */
  const isValid = useMemo(() => {
    return (
      values.serviceTitle.trim().length > 0 &&
      values.category.trim().length > 0 &&
      values.price.trim().length > 0 &&
      values.campusZone.trim().length > 0 &&
      values.contactPreference.trim().length > 0 &&
      values.summary.trim().length > 0
    );
  }, [values]);

  function updateField<K extends keyof FormValues>(field: K, next: FormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: next }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Duplicate-click guard while a Server Action is in flight (also cleared in finally).
    if (!signedIn || !isValid || isSubmitting) {
      if (!signedIn) {
        setSubmitError("Please sign in to list a service.");
      }
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Server Action validates and INSERTs into `service_listings`.
      const result = await createServiceListing({
        title: values.serviceTitle,
        category: values.category,
        price: values.price,
        campusZone: values.campusZone,
        contactPreference: values.contactPreference,
        summary: values.summary,
      });

      // Structured validation / PostgREST failures (no throw from the action).
      if (!result.ok) {
        setSubmitError(result.error);
        return;
      }

      // Only navigate after persistence succeeds. Omit router.refresh(): it revalidates the
      // *current* segment and was leaving the UI stuck in “Rendering…” during this transition.
      router.push("/browse");
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Something went wrong. Please try again.",
      );
    } finally {
      // End “Submitting…” whether we stay (error) or leave (success navigation).
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/50">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-white">
          List a service
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          Share what you offer on CampusConnect. When you set a price, think
          peer-appropriate and accessible — most students are balancing tuition,
          rent, and meals.
        </p>

        {!signedIn ? (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/35 dark:text-amber-100"
          >
            Please sign in to list a service.{" "}
            <Link href="/sign-in" className={textLinkIndigoInlineSm}>
              Sign in
            </Link>
          </div>
        ) : null}

        {submitError ? (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            {submitError}
          </div>
        ) : null}

        <form className="mt-8 space-y-5" onSubmit={onSubmit}>
          <FormField label="Service title" htmlFor="serviceTitle" required>
            <input
              id="serviceTitle"
              name="serviceTitle"
              type="text"
              value={values.serviceTitle}
              onChange={(e) => updateField("serviceTitle", e.target.value)}
              placeholder="e.g. Calculus II tutoring"
              className={inputClassName}
              required
            />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Category" htmlFor="category" required>
              <div className="relative">
                <select
                  id="category"
                  name="category"
                  value={values.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className={selectClassName}
                  required
                >
                  <option value="">Select category</option>
                  {ALL_SERVICE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-zinc-400 dark:text-zinc-500"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="m4 6 4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>
            </FormField>

            <FormField
              label="Price"
              htmlFor="price"
              hint="Typical student-friendly ranges: tutoring often $15–40/hr; quick tasks and bundles often $30–100 — adjust for your skill and time."
              required
            >
              <input
                id="price"
                name="price"
                type="text"
                value={values.price}
                onChange={(e) => updateField("price", e.target.value)}
                placeholder="e.g. $25/hr or $80 flat"
                className={inputClassName}
                required
              />
            </FormField>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Availability" htmlFor="availability" hint="Optional.">
              <input
                id="availability"
                name="availability"
                type="text"
                value={values.availability}
                onChange={(e) => updateField("availability", e.target.value)}
                placeholder="e.g. Weeknights, weekends"
                className={inputClassName}
              />
            </FormField>

            <FormField label="Campus zone / location" htmlFor="campusZone" required>
              <input
                id="campusZone"
                name="campusZone"
                type="text"
                value={values.campusZone}
                onChange={(e) => updateField("campusZone", e.target.value)}
                placeholder="e.g. STEM quad"
                className={inputClassName}
                required
              />
            </FormField>
          </div>

          <FormField
            label="Short description"
            htmlFor="summary"
            hint="Keep it clear and student-friendly."
            required
          >
            <textarea
              id="summary"
              name="summary"
              rows={5}
              value={values.summary}
              onChange={(e) => updateField("summary", e.target.value)}
              placeholder="Describe what students can expect, response time, and what is included."
              className={inputClassName}
              required
            />
          </FormField>

          <fieldset>
            <legend className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Contact preference
            </legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {(["CampusConnect chat", "Email", "Phone"] as const).map((option) => {
                const selected = values.contactPreference === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => updateField("contactPreference", option)}
                    className={
                      selected
                        ? "rounded-full bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 ring-1 ring-indigo-600/80 transition hover:bg-indigo-500"
                        : "rounded-full bg-white px-3 py-2 text-sm font-medium text-zinc-700 ring-1 ring-zinc-200/80 transition hover:bg-zinc-50 hover:ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-zinc-800"
                    }
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-col gap-3 border-t border-zinc-200 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
            <p className="text-xs text-zinc-500 dark:text-zinc-500">
              {/* Ownership: service_listings.profile_id = signed-in Auth user id (see Server Action). */}
              Listings are saved under your signed-in CampusConnect account.
            </p>
            <button
              type="submit"
              disabled={!signedIn || !isValid || isSubmitting}
              className="inline-flex h-11 min-h-[2.75rem] items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-semibold text-white transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:ring-offset-zinc-900 dark:hover:bg-zinc-100"
            >
              {isSubmitting ? "Submitting..." : "Submit listing"}
            </button>
          </div>
        </form>
      </section>

      <aside className="rounded-3xl border border-zinc-200 bg-linear-to-br from-zinc-100 to-white p-6 shadow-sm dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-950">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          Listing tips
        </h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          <li>Be specific about what is included for the listed price.</li>
          <li>Add realistic availability so students know when to book.</li>
          <li>Use campus landmarks for easy, safe meetups.</li>
          <li>Reply quickly to earn better ratings and more repeat clients.</li>
        </ul>
      </aside>
    </div>
  );
}

function FormField({
  label,
  htmlFor,
  hint,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        {label}
        {required ? <span className="ml-1 text-indigo-600 dark:text-indigo-400">*</span> : null}
      </label>
      {hint ? (
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">{hint}</p>
      ) : null}
      <div className="mt-2">{children}</div>
    </div>
  );
}

const inputClassName =
  "w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 shadow-sm outline-none ring-indigo-500/0 transition placeholder:text-zinc-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-500/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-indigo-500/50";

const selectClassName = `${inputClassName} appearance-none pr-10 [color-scheme:light] dark:[color-scheme:dark]`;
