"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

interface LoginViewProps {
  nextPath?: string;
  initialError?: string | null;
}

export function LoginView({
  nextPath = "/",
  initialError = null,
}: LoginViewProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const supabase = createClient();
      const safeNext =
        nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;

      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
        },
      });

      if (oauthError) {
        setError(oauthError.message);
        setIsSubmitting(false);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start Google sign-in. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex flex-1 items-center justify-center bg-light-surface px-4 py-10 text-deep-ink sm:px-6">
      <div className="flex w-full max-w-[780px] flex-col overflow-hidden rounded-[12px] border border-soft-neutral bg-light-surface shadow-sm md:flex-row">
        <div className="flex w-full flex-col justify-center gap-2 bg-gradient-to-b from-brand-blue to-deep-ink p-6 text-light-surface uppercase md:w-[280px] md:shrink-0 sm:p-7">
          <h1 className="font-display text-xl font-normal leading-8 tracking-[0.03em] sm:text-2xl">
            Sabra Carrom Portal
          </h1>
          <p className="font-display text-xs font-normal leading-5 tracking-[0.03em] sm:text-sm">
            Google Account Sign-In
          </p>
        </div>

        <div className="flex flex-1 flex-col justify-center gap-5 p-6 sm:p-8">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-display text-lg font-semibold tracking-tight text-deep-ink">
              Sign in with Google
            </h2>
            <p className="font-label text-sm font-normal leading-6 text-deep-ink sm:text-[15px]">
              Use your Google account to access your student profile, Detailed
              ICF Scoreboard, and team official tools.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-[6px] border border-destructive/30 bg-destructive/10 px-3 py-2 font-label text-sm font-normal text-destructive"
            >
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isSubmitting}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[6px] bg-gradient-to-b from-brand-blue to-deep-ink px-5 py-2.5 font-label text-xs font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface disabled:cursor-not-allowed disabled:opacity-60 sm:text-[13px]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4 shrink-0 fill-current"
            >
              <path d="M21.35 11.1H12v2.98h5.35c-.23 1.25-.94 2.31-2 3.01v2.5h3.23c1.89-1.74 2.97-4.3 2.97-7.35 0-.62-.06-1.22-.2-1.84Z" />
              <path d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.23-2.5c-.9.6-2.04.96-3.39.96-2.61 0-4.82-1.76-5.61-4.13H3.06v2.58A9.99 9.99 0 0 0 12 22Z" />
              <path d="M6.39 13.92A6 6 0 0 1 6.08 12c0-.67.12-1.31.31-1.92V7.5H3.06A9.99 9.99 0 0 0 2 12c0 1.61.39 3.14 1.06 4.5l3.33-2.58Z" />
              <path d="M12 5.95c1.47 0 2.79.51 3.83 1.5l2.87-2.87C16.95 2.95 14.69 2 12 2A9.99 9.99 0 0 0 3.06 7.5l3.33 2.58C7.18 7.71 9.39 5.95 12 5.95Z" />
            </svg>
            <span>{isSubmitting ? "Redirecting to Google..." : "Sign in with Google"}</span>
          </button>

          <Link
            href="/rankings"
            className="text-center font-label text-sm font-normal leading-5 text-primary-navy hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
          >
            Back to Public Rankings
          </Link>
        </div>
      </div>
    </main>
  );
}
