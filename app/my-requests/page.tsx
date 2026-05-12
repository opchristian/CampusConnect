import Link from "next/link";
import type { Metadata } from "next";
import { SectionInner } from "@/components/section-inner";
import { SiteHeader } from "@/components/site-header";
import { StudentBookingRequestCard } from "@/components/student-booking-request-card";
import { fetchBookingMessagesByBookingIds } from "@/lib/booking-messages/fetch-booking-messages";
import { fetchBookingRequestsForRequesterProfileId } from "@/lib/my-requests/fetch-booking-requests-by-requester-profile";
import { getSupabaseAuthUser } from "@/lib/supabase/auth-user";
import {
  textLinkIndigoInlineSm,
  textLinkIndigoSm,
} from "@/lib/ui/text-link-indigo";

export const metadata: Metadata = {
  title: "My requests — CampusConnect",
  description:
    "See status of booking requests you’ve sent to campus service providers.",
};

/** Auth-scoped booking list — no email search once signed in. */
export const dynamic = "force-dynamic";

const listPrimaryButtonClass =
  "inline-flex h-11 min-h-[2.75rem] shrink-0 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100";

export default async function MyRequestsPage() {
  /**
   * My Requests lists rows where `requester_profile_id` = signed-in Auth user id.
   * `requester_email` remains on each row for notifications/contact display.
   */
  const authUser = await getSupabaseAuthUser();
  const requesterProfileId = authUser?.id?.trim() ?? "";

  if (!requesterProfileId) {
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
                <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  My requests
                </h1>
              </div>
              <Link href="/browse" className={textLinkIndigoSm}>
                <span aria-hidden>←</span>
                Back to Browse
              </Link>
            </div>
            <div className="rounded-3xl border border-dashed border-zinc-600 bg-zinc-900/40 px-6 py-16 text-center dark:border-zinc-700">
              <p className="text-lg font-medium text-white">Sign in required</p>
              <p className="mt-3 max-w-md mx-auto text-sm leading-relaxed text-zinc-400">
                Sign in to see booking requests tied to your CampusConnect account. Your email on each request is kept for notifications and contact.
              </p>
              <div className="mt-8">
                <Link href="/sign-in" className={listPrimaryButtonClass + " inline-flex"}>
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
                Track replies from providers on CampusConnect.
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

  const loaded = await fetchBookingRequestsForRequesterProfileId(requesterProfileId);

  const msgByBooking =
    loaded.ok && loaded.requests.length > 0
      ? await fetchBookingMessagesByBookingIds(loaded.requests.map((r) => r.id))
      : new Map();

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
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                My requests
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
                Requests you send while signed in appear here automatically. Status flows from{" "}
                <span className="text-zinc-300">pending</span> to{" "}
                <span className="text-emerald-300">accepted</span> or{" "}
                <span className="text-rose-200">declined</span>. After acceptance, providers may request completion and you confirm when the service is done — then you can leave a review. Your email stays on each row for notifications and contact.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/browse" className={textLinkIndigoSm}>
                <span aria-hidden>←</span>
                Back to Browse
              </Link>
            </div>
          </div>

          {!loaded.ok ? (
            <p
              role="alert"
              className="rounded-2xl border border-red-900/60 bg-red-950/35 px-4 py-3 text-sm text-red-200"
            >
              {loaded.error}
            </p>
          ) : loaded.requests.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-zinc-700 bg-zinc-900/40 px-6 py-16 text-center">
              <p className="text-lg font-medium text-white">No booking requests yet.</p>
              <p className="mt-2 text-sm text-zinc-400">
                Browse services and use Message / Book while signed in — your requests will show here.
              </p>
              <div className="mt-8">
                <Link href="/browse" className={listPrimaryButtonClass + " inline-flex"}>
                  Browse services
                </Link>
              </div>
            </div>
          ) : (
            <ul className="grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 xl:grid-cols-3">
              {loaded.requests.map((req) => (
                <li key={req.id}>
                  <StudentBookingRequestCard
                    request={req}
                    messages={msgByBooking.get(req.id) ?? []}
                  />
                </li>
              ))}
            </ul>
          )}
        </SectionInner>
      </main>

      <footer className="mt-auto border-t border-zinc-800/80 bg-zinc-900/30 py-8">
        <SectionInner>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-sm text-zinc-400">
              Track replies from providers without reloading your inbox guesses.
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
