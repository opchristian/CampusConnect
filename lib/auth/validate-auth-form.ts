/** Shared with sign-in/sign-up Client Components — matches Supabase default password floors. */
export const MIN_PASSWORD_LENGTH = 8;

/** Returns human-readable validation error message, or `null` when valid. */
export function validateCampusEmail(emailRaw: string): string | null {
  const email = emailRaw.trim();
  if (!email) return "Enter your email.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Enter a valid email address.";
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return null;
}
