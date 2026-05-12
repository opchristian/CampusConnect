import Link from "next/link";
import { NotificationsMenu } from "@/components/notifications-menu";
import { PostListingMenu } from "@/components/post-listing-menu";
import { SectionInner } from "@/components/section-inner";
import { SiteHeaderAccountMenu } from "@/components/site-header-account-menu";
import { SiteHeaderNavDrawer } from "@/components/site-header-nav-drawer";
import {
  PRIMARY_HEADER_NAV,
  type SiteHeaderNavId,
} from "@/components/site-header-nav-config";
import { fetchNotificationsForHeader } from "@/lib/notifications/fetch-notifications-for-header";
import { ensureProfileForAuthUser } from "@/lib/profiles/ensure-profile-for-auth-user";
import { getSupabaseAuthUser } from "@/lib/supabase/auth-user";
import { getSupabaseServer } from "@/lib/supabase/server";

export type { SiteHeaderNavId } from "@/components/site-header-nav-config";

type SiteHeaderProps = {
  /** Highlights the matching primary nav item (typically on `/browse`). */
  activeNav?: SiteHeaderNavId;
};

const signInClass =
  "inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium text-zinc-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 sm:text-sm";

export async function SiteHeader({ activeNav }: SiteHeaderProps) {
  const authUser = await getSupabaseAuthUser();
  if (authUser?.id && authUser.email) {
    const supabase = await getSupabaseServer();
    const synced = await ensureProfileForAuthUser(supabase, authUser);
    if (!synced.ok) {
      console.error("[SiteHeader] ensureProfileForAuthUser:", synced.error);
    }
  }

  const viewerProfileId = authUser?.id?.trim() ?? "";
  const signedIn = viewerProfileId.length > 0;
  const essentialsInboxHref = signedIn
    ? "/essentials/requests"
    : `/sign-in?next=${encodeURIComponent("/essentials/requests")}`;

  const notificationState = signedIn
    ? await fetchNotificationsForHeader(viewerProfileId)
    : { items: [], unreadCount: 0 };

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-800/80 bg-zinc-950/80 text-zinc-50 backdrop-blur-md">
      <SectionInner>
        <div className="flex min-h-[3.5rem] w-full flex-nowrap items-center justify-between gap-4 py-2 sm:min-h-16 lg:gap-8 lg:py-0">
          <div className="flex min-w-0 flex-1 items-center gap-6 lg:gap-8">
            <Link
              href="/"
              className="flex min-w-0 shrink-0 items-center gap-2 text-lg font-semibold tracking-tight text-white"
            >
              <span
                aria-hidden
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-sm font-bold shadow-sm shadow-indigo-500/30"
              >
                CC
              </span>
              <span className="hidden whitespace-nowrap sm:inline">CampusConnect</span>
              <span className="inline whitespace-nowrap sm:hidden">CC</span>
            </Link>
            <nav
              className="hidden min-w-0 items-center gap-6 overflow-x-auto text-sm font-medium text-zinc-300 lg:flex"
              aria-label="Primary"
            >
              {PRIMARY_HEADER_NAV.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={
                      "shrink-0 whitespace-nowrap py-2 " +
                      (isActive
                        ? "font-semibold text-indigo-400"
                        : "transition hover:text-white")
                    }
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 flex-nowrap items-center gap-4">
            {signedIn ? (
              <NotificationsMenu
                viewerProfileId={viewerProfileId || null}
                initialItems={notificationState.items}
                initialUnreadCount={notificationState.unreadCount}
              />
            ) : null}

            {!signedIn ? (
              <Link href="/sign-in" className={signInClass}>
                Sign in
              </Link>
            ) : null}

            <div className="hidden lg:block">
              {signedIn ? (
                <SiteHeaderAccountMenu
                  essentialsInboxHref={essentialsInboxHref}
                />
              ) : null}
            </div>

            <SiteHeaderNavDrawer
              signedIn={signedIn}
              activeNav={activeNav}
              userEmail={authUser?.email ?? null}
            />

            <PostListingMenu />
          </div>
        </div>
      </SectionInner>
    </header>
  );
}
