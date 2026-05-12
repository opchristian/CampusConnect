import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SectionInner } from "@/components/section-inner";
import { fetchEssentialsRequestsForViewer } from "@/lib/essentials/fetch-essential-requests";
import { getSupabaseAuthUser } from "@/lib/supabase/auth-user";
import { getSupabaseServer } from "@/lib/supabase/server";
import { textLinkIndigoSm } from "@/lib/ui/text-link-indigo";
import { EssentialRequestsClient } from "./essential-requests-client";

export const metadata: Metadata = {
  title: "My Essential Requests — CampusConnect",
  description: "Respond to Essentials item requests — separate from service bookings.",
};

export default async function MyEssentialRequestsPage() {
  const authUser = await getSupabaseAuthUser();
  const viewerId = authUser?.id?.trim();
  if (!viewerId) {
    redirect(`/sign-in?next=${encodeURIComponent("/essentials/requests")}`);
  }

  const supabase = await getSupabaseServer();
  const { asSeller, asRequester } = await fetchEssentialsRequestsForViewer(
    supabase,
    viewerId,
  );

  return (
    <div className="flex min-h-full flex-col bg-zinc-950 font-sans text-zinc-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg dark:focus:bg-zinc-900"
      >
        Skip to main content
      </a>
      <SiteHeader activeNav="essentials" />
      <main id="main-content" className="flex-1 pb-14">
        <SectionInner>
          <div className="mx-auto max-w-4xl py-10">
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              My Essential Requests
            </h1>
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-zinc-400">
              Essentials are peer-to-peer (textbooks, calculators, giveaways). Accept or decline politely,
              finish in person, then mark unavailable on your listing when the item&apos;s gone. Service
              bookings stay on{" "}
              <Link href="/my-requests" className={textLinkIndigoSm}>
                My Requests
              </Link>{" "}
              /{" "}
              <Link href="/my-services" className={textLinkIndigoSm}>
                My Services
              </Link>
              .
            </p>

            <div className="mt-10">
              <EssentialRequestsClient
                viewerProfileId={viewerId}
                incoming={asSeller}
                outgoing={asRequester}
              />
            </div>
          </div>
        </SectionInner>
      </main>
    </div>
  );
}
