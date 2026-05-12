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
 * **`auth.signUp`**: Enable “Confirm email” in Supabase Dashboard → Authentication to force
 * manual verification — when confirmations are enabled, **`data.session` is null until the link
 * is clicked**. Auto-confirm projects receive a usable session instantly and navigate to Browse.
 */
export function SignUpForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [mismatch, setMismatch] = useState(false);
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

    const partsPre = [emailErr, pwErr].filter(Boolean) as string[];

    let mismatchIssue = false;
    if (password !== confirm) {
      mismatchIssue = true;
      setMismatch(true);
    } else {
      setMismatch(false);
    }

    if (partsPre.length > 0 || mismatchIssue) {
      const msgs = [...partsPre];
      if (mismatchIssue) msgs.push("Passwords must match.");
      setBanner({ variant: "error", text: msgs.join(" ") });
      return;
    }

    setBanner(null);
    setSubmitting(true);

    try {
      const supabase = getSupabaseBrowser();
      const nameTrim = fullName.trim();
      const { data, error } = await supabase.auth.signUp({
        email: emailTrim,
        password,
        options:
          typeof window !== "undefined"
            ? {
                emailRedirectTo: `${window.location.origin}/browse`,
                ...(nameTrim
                  ? { data: { full_name: nameTrim } }
                  : {}),
              }
            : undefined,
      });

      if (error) {
        console.error("[sign-up] auth.signUp failed", {
          message: error.message,
          status: error.status,
        });
        const raw = error.message;
        let friendly = raw;
        if (/already registered|user already/i.test(raw)) {
          friendly = "That email already has an account — try signing in.";
        } else if (/email signups are disabled/i.test(raw)) {
          friendly =
            "Email/password sign-up is disabled in Supabase Auth — enable the Email provider in your project.";
        }
        setBanner({ variant: "error", text: friendly });
        return;
      }

      console.info("[sign-up] auth.signUp succeeded", {
        hasSession: Boolean(data.session),
        authUserId: data.user?.id ?? null,
        email: data.user?.email ?? null,
      });

      const sessionAfterSignUp =
        data.session ??
        (await supabase.auth.getSession()).data.session ??
        null;

      const authUser = data.user;
      const canSyncProfileForInsert =
        Boolean(sessionAfterSignUp) &&
        Boolean(authUser?.id?.trim()) &&
        Boolean(authUser?.email?.trim());

      if (canSyncProfileForInsert && authUser?.email) {
        console.info("[sign-up] session present — calling ensureProfileForAuthUser", {
          authUserId: authUser.id,
        });
        const sync = await ensureProfileForAuthUser(supabase, authUser, {
          fullName: nameTrim || undefined,
        });
        console.info("[sign-up] ensureProfileForAuthUser result", sync);
        if (!sync.ok) {
          setBanner({
            variant: "error",
            text:
              sync.error ||
              "Account was created but saving your profile failed. Try signing in once, or check Supabase RLS on public.profiles.",
          });
          return;
        }

        setBanner({
          variant: "success",
          text: "Account ready — routing you toward Browse.",
        });
        router.refresh();
        router.replace("/browse");
        return;
      }

      if (authUser?.id && authUser.email) {
        console.warn(
          "[sign-up] Auth user exists but no usable session yet — profile insert skipped (common when Confirm email is enabled). Row will be created on first sign-in or when you open the app signed in.",
          { authUserId: authUser.id },
        );
      }

      setBanner({
        variant: "success",
        text:
          "Account created. If your project requires email confirmation, open the link in your inbox first — then sign in once. Your CampusConnect profile row is created when you have an active session (sign-in or after confirmation).",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
        Join the marketplace
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">
        Create account
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        After sign-up, your CampusConnect profile backs My Services, My Requests, listings, and booking
        identity — same Supabase Auth account everywhere.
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
          <AuthFormField
            label="Full name"
            htmlFor="signup-full-name"
            hint="Optional — we’ll derive a name from your email if you skip this."
          >
            <input
              id="signup-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                setMismatch(false);
                setBanner(null);
              }}
              placeholder="Jordan Lee"
              className={fieldInputClassName}
              disabled={submitting}
            />
          </AuthFormField>

          <AuthFormField label="Email" htmlFor="signup-email" required>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setMismatch(false);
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
            htmlFor="signup-password"
            hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
            required
          >
            <input
              id="signup-password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setMismatch(false);
                setBanner(null);
              }}
              placeholder="Create a strong password"
              className={fieldInputClassName}
              disabled={submitting}
              required
              minLength={MIN_PASSWORD_LENGTH}
            />
          </AuthFormField>

          <AuthFormField
            label="Confirm password"
            htmlFor="signup-confirm"
            required
          >
            <input
              id="signup-confirm"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value);
                setMismatch(false);
                setBanner(null);
              }}
              placeholder="Re-enter your password"
              className={fieldInputClassName}
              disabled={submitting}
              required
              minLength={MIN_PASSWORD_LENGTH}
              aria-invalid={mismatch}
              aria-describedby={mismatch ? "password-mismatch" : undefined}
            />
            {mismatch && banner?.variant !== "error" ? (
              <p
                id="password-mismatch"
                className="mt-2 text-sm font-medium text-red-600 dark:text-red-400"
                role="alert"
              >
                Passwords do not match.
              </p>
            ) : null}
          </AuthFormField>

          <div className="pt-1">
            <button
              type="submit"
              disabled={submitting}
              className={authPrimaryButtonClass}
            >
              {submitting ? "Creating account…" : "Create account"}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
          Already have an account?{" "}
          <Link href="/sign-in" className={textLinkIndigoInlineSm}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
