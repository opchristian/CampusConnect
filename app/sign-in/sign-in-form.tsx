"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { AuthFormField } from "@/components/auth-form-field";
import { ensureProfileForAuthUser } from "@/lib/profiles/ensure-profile-for-auth-user";
import {
  MIN_PASSWORD_LENGTH,
  validateCampusEmail,
  validatePassword,
} from "@/lib/auth/validate-auth-form";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { authPrimaryButtonClass } from "@/lib/ui/auth-primary-button-class";
import { fieldInputClassName } from "@/lib/ui/field-input-class";
import { textLinkIndigoInlineSm } from "@/lib/ui/text-link-indigo";

/**
 * Client-side Email + Password login.
 *
 * Cookies are written via `getSupabaseBrowser()` (@supabase/ssr); **`middleware.ts`**
 * invokes `auth.getUser()` so JWT refresh runs before SSR reads cookies on navigations.
 * Server Components should resolve identity with **`getSupabaseAuthUser()`** (verified user).
 */
export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{
    variant: "error" | "success";
    text: string;
  } | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const emailTrim = email.trim();
    const emailErr = validateCampusEmail(emailTrim);
    const pwErr = validatePassword(password);

    const parts = [emailErr, pwErr].filter(Boolean) as string[];
    if (parts.length > 0) {
      setBanner({ variant: "error", text: parts.join(" ") });
      return;
    }

    setBanner(null);
    setSubmitting(true);

    try {
      const supabase = getSupabaseBrowser();
      const { error } = await supabase.auth.signInWithPassword({
        email: emailTrim,
        password,
      });

      if (error) {
        const msg =
          error.message === "Invalid login credentials"
            ? "Incorrect email or password. Try again or create an account."
            : error.message;
        setBanner({ variant: "error", text: msg });
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user?.email) {
        console.error("[sign-in] getUser missing email after signInWithPassword");
        setBanner({
          variant: "error",
          text: "Signed in but session data was incomplete — refresh and try again.",
        });
        return;
      }

      console.info("[sign-in] ensuring profile row", { authUserId: user.id });
      const sync = await ensureProfileForAuthUser(supabase, user);
      console.info("[sign-in] ensureProfileForAuthUser result", sync);
      if (!sync.ok) {
        setBanner({
          variant: "error",
          text:
            sync.error ||
            "Signed in but profile sync failed — check Supabase policies or try again.",
        });
        return;
      }

      setBanner({
        variant: "success",
        text: "Signed in — routing you toward Browse.",
      });
      router.refresh();
      router.replace("/browse");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
        Welcome back
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">
        Sign in
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        Use your campus email and CampusConnect password. Enable the Email provider in Supabase
        Auth if errors mention disabled providers.
      </p>

      <div className="mt-8 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/50">
        {banner ? (
          <div
            className={
              banner.variant === "success"
                ? "mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-100"
                : "mb-6 whitespace-pre-wrap break-words rounded-2xl border border-red-500/30 bg-red-950/35 px-4 py-3 text-left text-sm text-red-100"
            }
            role={banner.variant === "error" ? "alert" : "status"}
          >
            {banner.text}
          </div>
        ) : null}

        <form id="auth-form" className="space-y-5" onSubmit={onSubmit} noValidate>
          <AuthFormField label="Email" htmlFor="signin-email" required>
            <input
              id="signin-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setBanner(null);
              }}
              placeholder="you@university.edu"
              className={fieldInputClassName}
              disabled={submitting}
              required
              minLength={3}
              inputMode="email"
            />
          </AuthFormField>

          <AuthFormField
            label="Password"
            htmlFor="signin-password"
            hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
            required
          >
            <input
              id="signin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setBanner(null);
              }}
              placeholder="••••••••"
              className={fieldInputClassName}
              required
              minLength={MIN_PASSWORD_LENGTH}
              disabled={submitting}
            />
          </AuthFormField>

          <div className="pt-1">
            <button
              type="submit"
              className={authPrimaryButtonClass}
              disabled={submitting}
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
          New to CampusConnect?{" "}
          <Link href="/sign-up" className={textLinkIndigoInlineSm}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
