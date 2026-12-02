"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { mapSupabaseAuthError } from "@/lib/auth/errors";
import { createClient } from "@/lib/supabase/client";

interface AuthFormProps {
  mode: "login" | "register";
  nextPath: string;
  initialError?: string | null;
}

export function AuthForm({ mode, nextPath, initialError }: AuthFormProps) {
  const router = useRouter();
  const isRegister = mode === "register";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(
    initialError ?? null
  );
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOAuthLoading, setIsOAuthLoading] = useState(false);

  function validateFields(): boolean {
    const errors: { fullName?: string; email?: string; password?: string } = {};

    if (isRegister) {
      if (fullName.trim().length < 2) {
        errors.fullName = "Please enter your full name (at least 2 characters).";
      }
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    if (password.length < 6) {
      errors.password = "Password must be at least 6 characters long.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setInfoMessage(null);

    if (!validateFields()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const trimmedEmail = email.trim();

      if (isRegister) {
        const trimmedName = fullName.trim();
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              full_name: trimmedName,
              name: trimmedName,
            },
          },
        });

        if (error) {
          setFormError(mapSupabaseAuthError(error.message));
          return;
        }

        if (data.session) {
          router.push(nextPath);
          router.refresh();
          return;
        }

        setInfoMessage(
          "Your account was created. Check your inbox to confirm your email before signing in."
        );
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setFormError(mapSupabaseAuthError(error.message));
        return;
      }

      router.push(nextPath);
      router.refresh();
    } catch {
      setFormError("Unable to reach authentication service. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGithubSignIn() {
    setFormError(null);
    setInfoMessage(null);
    setIsOAuthLoading(true);

    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        nextPath
      )}`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "github",
        options: { redirectTo },
      });

      if (error) {
        setFormError(mapSupabaseAuthError(error.message));
        setIsOAuthLoading(false);
      }
    } catch {
      setFormError("Unable to start GitHub sign-in. Please try again.");
      setIsOAuthLoading(false);
    }
  }

  const alternateHref =
    nextPath && nextPath !== "/dashboard"
      ? `${isRegister ? "/login" : "/register"}?next=${encodeURIComponent(
          nextPath
        )}`
      : isRegister
        ? "/login"
        : "/register";

  return (
    <Card className="p-6 sm:p-8">
      <div className="space-y-6">
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-input border border-[#E5B8B8] bg-[#FDF4F4] p-3.5 text-sm text-[#7A1F1F]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        ) : null}

        {infoMessage ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-input border border-lilac/50 bg-lavender p-3.5 text-sm text-deep"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{infoMessage}</span>
          </div>
        ) : null}

        <Button
          type="button"
          variant="secondary"
          size="lg"
          onClick={handleGithubSignIn}
          disabled={isSubmitting || isOAuthLoading}
          className="w-full"
        >
          {isOAuthLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4 fill-current"
            >
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58 0-.29-.01-1.04-.02-2.04-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49 1 .11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.82 1.1.82 2.22 0 1.61-.01 2.9-.01 3.29 0 .32.22.7.83.58A12.01 12.01 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
            </svg>
          )}
          {isOAuthLoading ? "Redirecting to GitHub..." : "Continue with GitHub"}
        </Button>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-border" />
          <span className="shrink-0 px-3 text-xs font-medium uppercase tracking-[0.06em] text-muted">
            or with email
          </span>
          <div className="flex-grow border-t border-border" />
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {isRegister ? (
            <div className="space-y-1.5">
              <label
                htmlFor="auth-name"
                className="block text-sm font-medium text-ink"
              >
                Full name
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (fieldErrors.fullName) {
                    setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.fullName)}
                aria-describedby={
                  fieldErrors.fullName ? "auth-name-error" : undefined
                }
                placeholder="e.g. Nadia Okafor"
                disabled={isSubmitting || isOAuthLoading}
                className="h-10 w-full rounded-input border border-border bg-white px-3 text-sm text-ink placeholder:text-muted focus:border-spark focus:outline-none focus:ring-2 focus:ring-spark/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark disabled:bg-chalk disabled:opacity-60"
              />
              {fieldErrors.fullName ? (
                <p id="auth-name-error" className="text-xs text-[#9B2222]">
                  {fieldErrors.fullName}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <label
              htmlFor="auth-email"
              className="block text-sm font-medium text-ink"
            >
              Email address
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "auth-email-error" : undefined}
              placeholder="you@university.edu"
              disabled={isSubmitting || isOAuthLoading}
              className="h-10 w-full rounded-input border border-border bg-white px-3 text-sm text-ink placeholder:text-muted focus:border-spark focus:outline-none focus:ring-2 focus:ring-spark/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark disabled:bg-chalk disabled:opacity-60"
            />
            {fieldErrors.email ? (
              <p id="auth-email-error" className="text-xs text-[#9B2222]">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="auth-password"
              className="block text-sm font-medium text-ink"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password
                    ? "auth-password-error"
                    : isRegister
                      ? "auth-password-hint"
                      : undefined
                }
                placeholder={
                  isRegister ? "At least 6 characters" : "Enter your password"
                }
                disabled={isSubmitting || isOAuthLoading}
                className="h-10 w-full rounded-input border border-border bg-white pl-3 pr-10 text-sm text-ink placeholder:text-muted focus:border-spark focus:outline-none focus:ring-2 focus:ring-spark/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark disabled:bg-chalk disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-lavender hover:text-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-spark"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.password ? (
              <p id="auth-password-error" className="text-xs text-[#9B2222]">
                {fieldErrors.password}
              </p>
            ) : isRegister ? (
              <p id="auth-password-hint" className="text-xs text-muted">
                Minimum 6 characters.
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting || isOAuthLoading}
            className="mt-2 w-full"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {isRegister ? "Creating account..." : "Signing in..."}
              </>
            ) : isRegister ? (
              "Create account"
            ) : (
              "Sign in"
            )}
          </Button>
        </form>

        <p className="border-t border-border pt-4 text-center text-sm text-muted">
          {isRegister ? "Already have an account?" : "New to Buildemics?"}{" "}
          <Link
            href={alternateHref}
            className="rounded-input font-medium text-deep underline-offset-4 hover:text-spark hover:underline"
          >
            {isRegister ? "Log in" : "Create an account"}
          </Link>
        </p>
      </div>
    </Card>
  );
}

