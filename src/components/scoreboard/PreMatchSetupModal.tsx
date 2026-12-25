"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface MatchSetupValues {
  playerAName: string;
  playerBName: string;
  timeLimitMinutes: 60 | 45 | 30;
  maxBoards: number;
  tossWinner: "A" | "B";
}

interface PreMatchSetupModalProps {
  isOpen: boolean;
  initialValues: MatchSetupValues;
  showTossWinner?: boolean;
  confirmBeforeStart?: boolean;
  onClose: () => void;
  onStartMatch: (values: MatchSetupValues) => void;
}

const TIME_OPTIONS: readonly { minutes: 60 | 45 | 30; label: string }[] = [
  { minutes: 60, label: "60:00 ICF Standard" },
  { minutes: 45, label: "45:00" },
  { minutes: 30, label: "30:00" },
];

export function PreMatchSetupModal({
  isOpen,
  initialValues,
  showTossWinner = false,
  confirmBeforeStart = false,
  onClose,
  onStartMatch,
}: PreMatchSetupModalProps) {
  const [playerAName, setPlayerAName] = useState(initialValues.playerAName);
  const [playerBName, setPlayerBName] = useState(initialValues.playerBName);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<60 | 45 | 30>(
    initialValues.timeLimitMinutes
  );
  const [maxBoardsInput, setMaxBoardsInput] = useState(
    String(initialValues.maxBoards)
  );
  const [tossWinner, setTossWinner] = useState<"A" | "B">(
    initialValues.tossWinner
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedA = playerAName.trim();
    const trimmedB = playerBName.trim();

    if (!trimmedA || !trimmedB) {
      setError("Please enter names for both Player A and Player B.");
      return;
    }
    if (trimmedA.toLowerCase() === trimmedB.toLowerCase()) {
      setError("Player A and Player B must have different names.");
      return;
    }

    const parsedBoards = Number.parseInt(maxBoardsInput, 10);
    if (Number.isNaN(parsedBoards) || parsedBoards < 1 || parsedBoards > 20) {
      setError("Max boards must be a whole number between 1 and 20.");
      return;
    }

    if (
      confirmBeforeStart &&
      !window.confirm(
        "Start a new match? This will clear the current scoreboard and reset the timer."
      )
    ) {
      return;
    }

    setError(null);
    onStartMatch({
      playerAName: trimmedA,
      playerBName: trimmedB,
      timeLimitMinutes,
      maxBoards: parsedBoards,
      tossWinner,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-deep-ink/50 p-4"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pre-match-setup-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-[520px] rounded-[12px] border border-soft-neutral bg-light-surface p-5 shadow-xl sm:p-6"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="pre-match-setup-title"
              className="font-display text-xl font-normal leading-8 tracking-[0.03em] text-deep-ink uppercase sm:text-2xl"
            >
              Pre-Match Setup
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 cursor-pointer items-center justify-center rounded-[6px] bg-soft-neutral px-3 font-label text-xs font-bold leading-4 text-deep-ink uppercase transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
            >
              Close
            </button>
          </div>

          <p className="font-label text-sm font-normal leading-5 text-deep-ink">
            Set the players and match limits.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
                Player A Name
              </span>
              <input
                type="text"
                value={playerAName}
                onChange={(e) => setPlayerAName(e.target.value)}
                placeholder="Enter Player A name"
                maxLength={50}
                className="min-h-11 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2.5 font-label text-sm font-normal text-deep-ink placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
                Player B Name
              </span>
              <input
                type="text"
                value={playerBName}
                onChange={(e) => setPlayerBName(e.target.value)}
                placeholder="Enter Player B name"
                maxLength={50}
                className="min-h-11 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2.5 font-label text-sm font-normal text-deep-ink placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
              Match Time Limit
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {TIME_OPTIONS.map((opt) => {
                const isSelected = timeLimitMinutes === opt.minutes;
                return (
                  <button
                    key={opt.minutes}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setTimeLimitMinutes(opt.minutes)}
                    className={cn(
                      "min-h-14 cursor-pointer rounded-[6px] border px-2.5 py-3 text-center font-label text-sm font-normal leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy",
                      isSelected
                        ? "border-primary-navy bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                        : "border-muted-slate bg-light-surface text-deep-ink hover:bg-soft-neutral/40"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-4">
            <label className="flex w-[120px] flex-col gap-2">
              <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
                Max Boards
              </span>
              <input
                type="number"
                min={1}
                max={20}
                value={maxBoardsInput}
                onChange={(e) => setMaxBoardsInput(e.target.value)}
                className="min-h-11 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2.5 font-label text-sm font-normal text-deep-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
              />
            </label>
            <p className="pb-2.5 font-label text-sm font-normal leading-5 text-deep-ink">
              Default: 8
            </p>
          </div>

          {showTossWinner && (
            <div className="flex flex-col gap-2">
              <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
                Toss Winner (First Break)
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(["A", "B"] as const).map((side) => {
                  const isSelected = tossWinner === side;
                  return (
                    <button
                      key={side}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setTossWinner(side)}
                      className={cn(
                        "min-h-11 cursor-pointer rounded-[6px] border px-4 py-2.5 font-label text-sm font-bold tracking-[0.04em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy",
                        isSelected
                          ? "border-primary-navy bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                          : "border-muted-slate bg-light-surface text-deep-ink hover:bg-soft-neutral/40"
                      )}
                    >
                      Player {side}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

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
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-[6px] border border-primary-navy bg-gradient-to-b from-brand-blue to-deep-ink px-4 py-3 font-label text-xs font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface sm:text-[13px]"
          >
            Start Match
          </button>
        </form>
      </div>
    </div>
  );
}
