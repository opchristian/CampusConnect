import Link from "next/link";
import type { Metadata } from "next";
import { SectionInner } from "@/components/section-inner";
import { SiteHeader } from "@/components/site-header";
import { getSupabaseAuthUser } from "@/lib/supabase/auth-user";
import { textLinkIndigoSm } from "@/lib/ui/text-link-indigo";
import { ListEssentialForm } from "@/app/essentials/list-essential-form";

export const metadata: Metadata = {
  title: "List an essential — CampusConnect",
  description:
    "List textbooks, calculators, or other student essentials for on-campus pickup.",
};

export default async function ListEssentialPage() {
  const authUser = await getSupabaseAuthUser();

  return (
    <div className="flex min-h-full flex-col bg-zinc-950 font-sans text-zinc-50">
      <SiteHeader activeNav="essentials" />
      <main id="main-content" className="flex-1 py-8 sm:py-12">
        <SectionInner>
          <ListEssentialForm viewerUserId={authUser?.id ?? null} />
        </SectionInner>
      </main>
      <footer className="mt-auto border-t border-zinc-800/80 bg-zinc-900/30 py-8">
        <SectionInner>
          <Link href="/essentials" className={textLinkIndigoSm}>
            Academic essentials
          </Link>
        </SectionInner>
      </footer>
    </div>
  );
}
