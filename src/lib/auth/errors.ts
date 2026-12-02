const AUTH_QUERY_ERROR_MESSAGES: Record<string, string> = {
  oauth_cancelled:
    "GitHub sign-in was cancelled. You can try again whenever you are ready.",
  oauth_failed:
    "Unable to complete GitHub sign-in. Please try again.",
  missing_code:
    "Sign-in verification code was missing or expired. Please try again.",
  session_expired: "Your session has expired. Please sign in again.",
};

/**
 * Resolves only recognized fixed error codes from query parameters.
 * Arbitrary query-string error messages are ignored.
 */
export function getAuthQueryErrorMessage(
  code: string | null | undefined
): string | null {
  if (!code || typeof code !== "string") {
    return null;
  }
  const normalized = code.trim();
  return AUTH_QUERY_ERROR_MESSAGES[normalized] ?? null;
}

/**
 * Maps Supabase Auth errors to fixed, user-friendly messages without exposing internals.
 */
export function mapSupabaseAuthError(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("invalid login credentials")) {
    return "Incorrect email address or password. Please check your details and try again.";
  }
  if (
    lower.includes("user already registered") ||
    lower.includes("already been registered")
  ) {
    return "An account with this email address already exists. Try signing in instead.";
  }
  if (lower.includes("password should be at least")) {
    return "Password must be at least 6 characters long.";
  }
  if (lower.includes("unable to validate email address")) {
    return "Please enter a valid email address.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please confirm your email address before signing in.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (lower.includes("provider is not enabled")) {
    return "GitHub sign-in is not currently enabled on this project.";
  }
  if (lower.includes("signups not allowed") || lower.includes("signup is disabled")) {
    return "New account registrations are currently unavailable.";
  }
  if (lower.includes("failed to fetch") || lower.includes("network")) {
    return "Unable to reach the authentication service. Please check your connection and try again.";
  }

  return "Authentication could not be completed. Please check your details and try again.";
}

