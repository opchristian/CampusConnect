import { SectionInner } from "@/components/section-inner";
import { SiteHeader } from "@/components/site-header";

export default function EssentialsLoading() {
  return (
    <div className="flex min-h-full flex-col bg-zinc-950 font-sans text-zinc-50">
      <SiteHeader activeNav="essentials" />
      <main id="main-content" className="flex flex-1 flex-col py-24">
        <SectionInner>
          <p
            className="text-center text-sm font-medium text-zinc-400"
            role="status"
            aria-live="polite"
          >
            Loading essentials...
          </p>
        </SectionInner>
      </main>
    </div>
  );
}
