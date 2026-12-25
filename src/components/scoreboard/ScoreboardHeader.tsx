"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

export type ScoreboardMode = "simple" | "detailed";

interface ScoreboardHeaderProps {
  activeMode: ScoreboardMode;
  onOpenSetup: () => void;
}

export function ScoreboardHeader({
  activeMode,
  onOpenSetup,
}: ScoreboardHeaderProps) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6 lg:px-8">
      <div
        role="navigation"
        aria-label="Scoreboard mode"
        className="flex w-full items-center gap-2 sm:w-auto sm:gap-2.5"
      >
        <Link
          href="/scoreboard/simple"
          aria-current={activeMode === "simple" ? "page" : undefined}
          className={cn(
            "inline-flex min-h-11 flex-1 items-center justify-center rounded-[6px] border px-3 py-2.5 text-center font-label text-xs font-bold leading-5 tracking-[0.04em] uppercase whitespace-nowrap transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface sm:flex-initial sm:px-4 sm:text-[13px]",
            activeMode === "simple"
              ? "border-muted-slate bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
              : "border-soft-neutral bg-gradient-to-t from-muted-slate to-soft-neutral text-deep-ink hover:opacity-90"
          )}
        >
          Simple Scoreboard
        </Link>

        <Link
          href="/scoreboard/detailed"
          aria-current={activeMode === "detailed" ? "page" : undefined}
          className={cn(
            "inline-flex min-h-11 flex-1 items-center justify-center rounded-[6px] border px-3 py-2.5 text-center font-label text-xs font-bold leading-5 tracking-[0.04em] uppercase whitespace-nowrap transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface sm:flex-initial sm:px-4 sm:text-[13px]",
            activeMode === "detailed"
              ? "border-brand-blue bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
              : "border-muted-slate bg-light-surface text-deep-ink hover:bg-soft-neutral/40"
          )}
        >
          Detailed ICF Scoreboard
        </Link>
      </div>

      <button
        type="button"
        onClick={onOpenSetup}
        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-[6px] border border-muted-slate bg-light-surface px-4 py-2.5 font-label text-xs font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase whitespace-nowrap transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface sm:w-auto sm:text-[13px]"
      >
        Pre-Match Setup / New Match
      </button>
    </div>
  );
}
