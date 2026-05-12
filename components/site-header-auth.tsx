"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";
import { signOutAction } from "@/app/auth/sign-out-action";

function SignOutSubmitLabel({ idle }: { idle: string }) {
  const { pending } = useFormStatus();
  return <>{pending ? "Signing out…" : idle}</>;
}

/** Client island: SSR passes whether a Supabase JWT row exists (`getSupabaseAuthUser`). */
export function SiteHeaderAuth({ userEmail }: { userEmail: string | null }) {
  const signedIn = Boolean(userEmail);

  if (signedIn) {
    return (
      <>
        <Link
          href="/account"
          className="hidden shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-medium text-zinc-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 sm:inline sm:px-3 sm:text-sm"
          title={userEmail ?? undefined}
          aria-label={`Account — signed in as ${userEmail ?? ""}`}
        >
          Account
        </Link>
        <form action={signOutAction} className="inline shrink-0">
          <button
            type="submit"
            className="shrink-0 rounded-full px-2.5 py-2 text-xs font-medium text-zinc-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 sm:px-3 sm:text-sm"
          >
            <SignOutSubmitLabel idle="Sign out" />
          </button>
        </form>
      </>
    );
  }

  return (
    <Link
      href="/sign-in"
      className="shrink-0 rounded-full px-2.5 py-2 text-xs font-medium text-zinc-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 sm:px-3 sm:text-sm"
    >
      Sign in
    </Link>
  );
}
