"use client";

import { useState, useTransition } from "react";
import { startNewSeasonAction } from "../actions/extras-actions";

interface SeasonManagerProps {
  currentSeasonName: string;
  onSeasonStarted: (newSeasonName: string) => void;
}

export function SeasonManager({
  currentSeasonName,
  onSeasonStarted,
}: SeasonManagerProps) {
  const [newSeasonName, setNewSeasonName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleStartNewSeason = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newSeasonName.trim();
    if (!trimmed) {
      setError("Enter a name for the new season (e.g. Season 2).");
      return;
    }

    if (
      !window.confirm(
        `Archive "${currentSeasonName}" and start "${trimmed}"? Past matches are preserved and never deleted, and rankings will start fresh for ${trimmed}.`
      )
    ) {
      return;
    }

    setError(null);
    startTransition(async () => {
      const result = await startNewSeasonAction(trimmed);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setNewSeasonName("");
      onSeasonStarted(result.data.seasonName);
    });
  };

  return (
    <section className="flex flex-col gap-4 rounded-[8px] border border-soft-neutral px-7 py-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex flex-col gap-2 text-deep-ink">
        <h2 className="font-display text-xl font-normal leading-7 tracking-[0.03em] uppercase">
          Season Management
        </h2>
        <p className="font-label text-sm font-normal leading-5">
          Active season:{" "}
          <span className="font-semibold">{currentSeasonName}</span>. Starting
          a new season archives the current season without deleting any matches.
        </p>
        {error && (
          <p
            role="alert"
            className="font-label text-xs font-normal text-destructive"
          >
            {error}
          </p>
        )}
      </div>

      <form
        onSubmit={handleStartNewSeason}
        className="flex w-full flex-col gap-3 sm:flex-row sm:items-end lg:w-auto"
      >
        <label className="flex flex-col gap-1.5 sm:w-56">
          <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
            New Season Name
          </span>
          <input
            type="text"
            value={newSeasonName}
            onChange={(e) => setNewSeasonName(e.target.value)}
            disabled={isPending}
            placeholder="e.g. Season 2"
            className="min-h-12 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2.5 font-label text-sm font-normal text-deep-ink placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
          />
        </label>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-[6px] border border-deep-ink bg-light-surface px-5 py-3 font-label text-sm font-bold leading-5 tracking-[0.04em] text-primary-navy uppercase transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:cursor-not-allowed disabled:opacity-60 sm:shrink-0"
        >
          {isPending ? "Starting..." : "Start New Season"}
        </button>
      </form>
    </section>
  );
}
