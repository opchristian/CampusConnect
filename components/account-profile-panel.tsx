"use client";

import { useRouter } from "next/navigation";
import {
  type FormEvent,
  useCallback,
  useEffect,
  useState,
  useTransition,
} from "react";

import { updateMyProfileAction } from "@/app/account/actions";
import type { MyAccountProfileRow } from "@/lib/account/fetch-my-account-profile";
import { formatProviderRatingSummary } from "@/lib/provider/format-provider-rating-summary";
import { fieldInputClassName } from "@/lib/ui/field-input-class";

/** Maps UI placeholder when a field was empty on load — edit fields use real empty strings. */
function displayToField(display: string): string {
  return display === "—" ? "" : display;
}

function ProfileDetail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-zinc-800 py-4 last:border-b-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
        {label}
      </dt>
      <dd className="mt-1.5 text-sm leading-relaxed text-zinc-100">{children}</dd>
    </div>
  );
}

type AccountProfilePanelProps = {
  /** Latest row from SSR — edits apply only to this Auth user's `profiles.id`. */
  profile: MyAccountProfileRow;
};

/**
 * Account hub: read-only profile details plus **Edit profile** flow scoped to the signed-in user.
 */
export function AccountProfilePanel({ profile }: AccountProfilePanelProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [campusZone, setCampusZone] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<{ full_name: string; bio: string; campus_zone: string }>
  >({});
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const syncFieldsFromProfile = useCallback(() => {
    setFullName(displayToField(profile.full_name));
    setBio(displayToField(profile.bio));
    setCampusZone(displayToField(profile.campus_zone));
  }, [profile.full_name, profile.bio, profile.campus_zone]);

  useEffect(() => {
    if (!editing) {
      syncFieldsFromProfile();
    }
  }, [editing, syncFieldsFromProfile]);

  function openEdit() {
    setBannerError(null);
    setSuccessMsg(null);
    setFieldErrors({});
    syncFieldsFromProfile();
    setEditing(true);
  }

  function cancelEdit() {
    setBannerError(null);
    setFieldErrors({});
    syncFieldsFromProfile();
    setEditing(false);
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBannerError(null);
    setSuccessMsg(null);
    setFieldErrors({});

    startTransition(async () => {
      const result = await updateMyProfileAction({
        full_name: fullName,
        bio,
        campus_zone: campusZone,
      });

      if (!result.ok) {
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        if (result.error) setBannerError(result.error);
        return;
      }

      setEditing(false);
      setSuccessMsg("Profile saved.");
      router.refresh();
    });
  }

  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-900/40 px-6 py-4 shadow-sm sm:px-8">
      <div className="flex flex-col gap-3 border-b border-zinc-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-400">
          {/* Editable fields are limited server-side to this session's `profiles` row. */}
          Update how you appear on listings and booking flows.
        </p>
        {!editing ? (
          <button
            type="button"
            onClick={openEdit}
            className="inline-flex shrink-0 items-center justify-center rounded-full border border-zinc-600 bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
          >
            Edit profile
          </button>
        ) : null}
      </div>

      {successMsg && !editing ? (
        <div
          role="status"
          className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-100"
        >
          {successMsg}
        </div>
      ) : null}

      {bannerError ? (
        <div
          role="alert"
          className="mt-4 rounded-2xl border border-red-500/30 bg-red-950/35 px-4 py-3 text-sm text-red-100"
        >
          {bannerError}
        </div>
      ) : null}

      {!editing ? (
        <dl className="pt-2">
          <ProfileDetail label="Full name">{profile.full_name}</ProfileDetail>
          <ProfileDetail label="Email">{profile.email}</ProfileDetail>
          <ProfileDetail label="Bio">{profile.bio}</ProfileDetail>
          <ProfileDetail label="Campus zone">{profile.campus_zone}</ProfileDetail>
          <ProfileDetail label="Rating">
            {formatProviderRatingSummary(profile.average_rating, profile.total_reviews)}
          </ProfileDetail>
          <ProfileDetail label="Profile & account ID">
            <code className="break-all rounded-lg bg-zinc-950 px-2 py-1 text-xs text-zinc-300 ring-1 ring-zinc-800">
              {profile.id}
            </code>
            <p className="mt-2 text-xs text-zinc-500">
              Same UUID as your Supabase Auth user — used for listings and booking ownership.
            </p>
          </ProfileDetail>
        </dl>
      ) : (
        <form className="mt-6 space-y-5" onSubmit={onSubmit} noValidate>
          <div>
            <label
              htmlFor="account-email"
              className="text-sm font-semibold text-zinc-100"
            >
              Email
            </label>
            <p className="mt-1 text-xs text-zinc-500">
              Campus email from your account — contact support to change it.
            </p>
            <input
              id="account-email"
              type="email"
              readOnly
              value={profile.email === "—" ? "" : profile.email}
              className={`${fieldInputClassName} mt-2 cursor-not-allowed opacity-90`}
            />
          </div>

          <div>
            <label htmlFor="account-full-name" className="text-sm font-semibold text-zinc-100">
              Full name<span className="text-indigo-400">*</span>
            </label>
            <input
              id="account-full-name"
              name="full_name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={`${fieldInputClassName} mt-2`}
              disabled={pending}
              required
              aria-invalid={Boolean(fieldErrors.full_name)}
            />
            {fieldErrors.full_name ? (
              <p className="mt-1 text-xs font-medium text-red-400" role="alert">
                {fieldErrors.full_name}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="account-campus" className="text-sm font-semibold text-zinc-100">
              Campus zone<span className="text-indigo-400">*</span>
            </label>
            <input
              id="account-campus"
              name="campus_zone"
              type="text"
              value={campusZone}
              onChange={(e) => setCampusZone(e.target.value)}
              placeholder="e.g. North quad, STEM library"
              className={`${fieldInputClassName} mt-2`}
              disabled={pending}
              required
              aria-invalid={Boolean(fieldErrors.campus_zone)}
            />
            {fieldErrors.campus_zone ? (
              <p className="mt-1 text-xs font-medium text-red-400" role="alert">
                {fieldErrors.campus_zone}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="account-bio" className="text-sm font-semibold text-zinc-100">
              Bio <span className="font-normal text-zinc-500">(optional)</span>
            </label>
            <p className="mt-1 text-xs text-zinc-500">Short intro — max 1,200 characters.</p>
            <textarea
              id="account-bio"
              name="bio"
              rows={5}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className={`${fieldInputClassName} mt-2`}
              disabled={pending}
              maxLength={1200}
              aria-invalid={Boolean(fieldErrors.bio)}
            />
            <p className="mt-1 text-xs text-zinc-500">{bio.length} / 1200</p>
            {fieldErrors.bio ? (
              <p className="mt-1 text-xs font-medium text-red-400" role="alert">
                {fieldErrors.bio}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-11 min-w-[8rem] items-center justify-center rounded-full bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:opacity-50"
            >
              {pending ? "Saving…" : "Save changes"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={cancelEdit}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-600 px-5 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500/40 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
