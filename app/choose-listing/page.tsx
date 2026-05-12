import Link from "next/link";
import type { Metadata } from "next";
import { SectionInner } from "@/components/section-inner";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Post listing — CampusConnect",
  description: "Choose whether to list a campus service or an essential item.",
};

const card =
  "group flex flex-col rounded-3xl border border-zinc-700/80 bg-zinc-900/50 p-6 transition hover:border-indigo-500/50 hover:bg-zinc-900 sm:p-8";

export default function ChooseListingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-50">
      <SiteHeader />
      <main className="flex flex-1 flex-col py-10 sm:py-14">
        <SectionInner>
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              What would you like to post?
            </h1>
            <p className="mt-2 text-sm text-zinc-400 sm:text-base">
              CampusConnect supports tutoring and other campus services plus academic essentials
              such as textbooks and calculators.
            </p>
          </div>
          <ul className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
            <li>
              <Link href="/list-service" className={card}>
                <span className="text-lg font-semibold text-white">
                  List a service
                  <span
                    aria-hidden
                    className="ml-2 inline-block translate-x-0 text-indigo-400 transition group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </span>
                <span className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Offer tutoring, notes help, rides, repairs, or other peer services.
                </span>
              </Link>
            </li>
            <li>
              <Link href="/essentials/new" className={card}>
                <span className="text-lg font-semibold text-white">
                  List an essential item
                  <span
                    aria-hidden
                    className="ml-2 inline-block translate-x-0 text-emerald-400 transition group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </span>
                <span className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Sell textbooks, calculators, lab gear — meet buyers on campus.
                </span>
              </Link>
            </li>
          </ul>
          <p className="mt-10 text-center text-sm">
            <Link
              href="/browse"
              className="font-medium text-indigo-400 transition hover:text-indigo-300"
            >
              ← Back to Browse
            </Link>
          </p>
        </SectionInner>
      </main>
    </div>
  );
}
