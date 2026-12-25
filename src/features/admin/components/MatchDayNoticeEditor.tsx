"use client";

import { useState, useTransition } from "react";
import { updateMatchDayNoticeAction } from "../actions/extras-actions";
import type { MatchDayNotice } from "../types";

function formatDateDisplay(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

interface MatchDayNoticeEditorProps {
  initialNotice: MatchDayNotice;
  onStatusFeedback?: (message: string) => void;
}

export function MatchDayNoticeEditor({
  initialNotice,
  onStatusFeedback,
}: MatchDayNoticeEditorProps) {
  const [notice, setNotice] = useState<MatchDayNotice>(initialNotice);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleUpdateNotice = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await updateMatchDayNoticeAction(notice);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setNotice(result.data);
      onStatusFeedback?.("Home page match-day notice updated.");
    });
  };

  return (
    <article className="flex flex-col gap-4 rounded-[8px] border border-soft-neutral bg-light-surface px-5 py-6">
      <h2 className="font-display text-xl font-semibold leading-7 tracking-[0.03em] text-deep-ink uppercase sm:text-2xl">
        Home Page Match-Day Notice Editor
      </h2>
      <p className="font-label text-sm font-normal leading-5 text-deep-ink">
        Edit the next ranking session and tournament countdown.
      </p>

      <form onSubmit={handleUpdateNotice} className="flex flex-col gap-5">
        <label className="flex flex-col gap-2">
          <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
            Next Ranking Session Date/Time
          </span>
          <input
            type="text"
            value={notice.sessionDateTime}
            onChange={(e) =>
              setNotice((prev) => ({
                ...prev,
                sessionDateTime: e.target.value,
              }))
            }
            disabled={isPending}
            className="min-h-12 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-3 font-label text-sm font-normal text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
            Venue
          </span>
          <input
            type="text"
            value={notice.venue}
            onChange={(e) =>
              setNotice((prev) => ({ ...prev, venue: e.target.value }))
            }
            disabled={isPending}
            className="min-h-12 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-3 font-label text-sm font-normal text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
            Target Tournament Countdown Date
          </span>
          <input
            type="date"
            value={notice.tournamentDate}
            onChange={(e) =>
              setNotice((prev) => ({
                ...prev,
                tournamentDate: e.target.value,
              }))
            }
            disabled={isPending}
            className="min-h-12 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-3 font-label text-sm font-normal text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
          />
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-[6px] border border-destructive/30 bg-destructive/10 px-3 py-2 font-label text-xs font-normal text-destructive"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[6px] border border-deep-ink bg-light-surface px-4 py-3 font-label text-sm font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Updating..." : "Update Home Notice"}
        </button>

        <p className="font-label text-sm font-normal leading-5 text-deep-ink">
          {notice.tournamentDate
            ? `Target date: ${formatDateDisplay(notice.tournamentDate)}`
            : "Tournament date not provided."}
        </p>
      </form>
    </article>
  );
}
