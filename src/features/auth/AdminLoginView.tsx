"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function AdminLoginView() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberSession, setRememberSession] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid official email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setError(null);
    // Preview mode: navigates to /admin until Supabase Auth + server-side role checks are wired.
    router.push("/admin");
  };

  return (
    <main className="flex flex-1 items-center justify-center bg-light-surface px-4 py-12 text-deep-ink sm:px-8">
      <div className="flex w-full max-w-[880px] flex-col overflow-hidden rounded-[12px] border border-soft-neutral bg-light-surface shadow-sm md:flex-row">
        <div className="flex w-full flex-col justify-center gap-2 bg-gradient-to-b from-brand-blue to-deep-ink p-8 text-light-surface uppercase md:w-[320px] md:shrink-0">
          <h1 className="font-display text-2xl font-normal leading-10 tracking-[0.03em] sm:text-[28px]">
            Restricted Admin Access
          </h1>
          <p className="font-display text-sm font-normal leading-6 tracking-[0.03em]">
            Team Officials Only
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col gap-6 p-6 sm:p-10"
        >
          <p className="font-label text-base font-normal leading-6 text-deep-ink">
            Sign in with your team-official credentials.
          </p>

          <label className="flex flex-col gap-2">
            <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
              Email
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter official email"
              autoComplete="email"
              className="min-h-12 rounded-[6px] border border-muted-slate bg-light-surface px-3.5 py-3 font-label text-sm font-normal text-deep-ink placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
              Password
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              className="min-h-12 rounded-[6px] border border-muted-slate bg-light-surface px-3.5 py-3 font-label text-sm font-normal text-deep-ink placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
            />
          </label>

          <label className="inline-flex w-fit cursor-pointer items-center gap-3 py-1">
            <input
              type="checkbox"
              checked={rememberSession}
              onChange={(e) => setRememberSession(e.target.checked)}
              className="size-5 rounded-[3px] border border-muted-slate accent-primary-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
            />
            <span className="font-label text-sm font-normal leading-5 text-deep-ink">
              Remember Session
            </span>
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-[6px] border border-destructive/30 bg-destructive/10 px-3 py-2 font-label text-sm font-normal text-destructive"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center rounded-[6px] bg-gradient-to-b from-brand-blue to-deep-ink px-5 py-3.5 font-label text-sm font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface"
          >
            Sign In to Dashboard
          </button>

          <Link
            href="/rankings"
            className="text-center font-label text-sm font-normal leading-5 text-primary-navy hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
          >
            Back to Public Rankings
          </Link>
        </form>
      </div>
    </main>
  );
}
