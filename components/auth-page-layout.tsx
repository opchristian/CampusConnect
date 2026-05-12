import Link from "next/link";
import { SectionInner } from "@/components/section-inner";
import { SiteHeader } from "@/components/site-header";
import { textLinkIndigoSm } from "@/lib/ui/text-link-indigo";

export function AuthPageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-zinc-950 font-sans text-zinc-50">
      <a
        href="#auth-form"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg dark:focus:bg-zinc-900"
      >
        Skip to form
      </a>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <div className="relative border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(99,102,241,0.16),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(129,140,248,0.12),transparent)]"
          />
          <SectionInner>
            <div className="relative py-10 sm:py-16">{children}</div>
          </SectionInner>
        </div>
      </main>
      <footer
        className="mt-auto border-t border-zinc-200/80 bg-zinc-100/50 py-8 dark:border-zinc-800/80 dark:bg-zinc-900/30"
        role="contentinfo"
      >
        <SectionInner>
          <p className="text-center text-sm text-zinc-500 dark:text-zinc-500">
            <Link href="/" className={textLinkIndigoSm + " justify-center"}>
              <span aria-hidden>←</span>
              Back to home
            </Link>
          </p>
        </SectionInner>
      </footer>
    </div>
  );
}
