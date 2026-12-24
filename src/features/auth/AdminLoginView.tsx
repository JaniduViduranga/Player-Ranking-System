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
    <main className="flex flex-1 items-center justify-center bg-light-surface px-4 py-10 text-deep-ink sm:px-6">
      <div className="flex w-full max-w-[780px] flex-col overflow-hidden rounded-[12px] border border-soft-neutral bg-light-surface shadow-sm md:flex-row">
        <div className="flex w-full flex-col justify-center gap-2 bg-gradient-to-b from-brand-blue to-deep-ink p-6 text-light-surface uppercase md:w-[280px] md:shrink-0 sm:p-7">
          <h1 className="font-display text-xl font-normal leading-8 tracking-[0.03em] sm:text-2xl">
            Restricted Admin Access
          </h1>
          <p className="font-display text-xs font-normal leading-5 tracking-[0.03em] sm:text-sm">
            Team Officials Only
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col gap-5 p-6 sm:p-8"
        >
          <p className="font-label text-sm font-normal leading-6 text-deep-ink sm:text-[15px]">
            Sign in with your team-official credentials.
          </p>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
              Email
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter official email"
              autoComplete="email"
              className="min-h-10.5 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2 font-label text-sm font-normal text-deep-ink placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
              Password
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              className="min-h-10.5 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2 font-label text-sm font-normal text-deep-ink placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
            />
          </label>

          <label className="inline-flex w-fit cursor-pointer items-center gap-2.5 py-0.5">
            <input
              type="checkbox"
              checked={rememberSession}
              onChange={(e) => setRememberSession(e.target.checked)}
              className="size-4 rounded-[3px] border border-muted-slate accent-primary-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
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
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-[6px] bg-gradient-to-b from-brand-blue to-deep-ink px-5 py-2.5 font-label text-xs font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface sm:text-[13px]"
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
