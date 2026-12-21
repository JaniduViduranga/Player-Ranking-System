"use client";

interface RankingsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RankingsError({ reset }: RankingsErrorProps) {
  return (
    <main className="w-full bg-light-surface text-deep-ink">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start gap-4 px-4 py-12 sm:px-8 lg:px-16">
        <h1 className="font-display text-3xl font-normal tracking-[0.03em] text-deep-ink uppercase sm:text-[40px]">
          Official Squad Rankings
        </h1>
        <div
          role="alert"
          className="w-full rounded-[6px] border border-destructive/30 bg-destructive/10 p-6 text-destructive"
        >
          <p className="font-label text-sm font-bold uppercase">
            Something went wrong loading rankings
          </p>
          <p className="mt-1 font-label text-sm font-normal">
            Please try again. If the problem continues, contact the team admin.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-4 cursor-pointer rounded-[4px] bg-gradient-to-b from-brand-blue to-deep-ink px-5 py-2.5 font-label text-sm font-bold tracking-[0.04em] text-light-surface uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2"
          >
            Try again
          </button>
        </div>
      </div>
    </main>
  );
}
