"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  PreMatchSetupModal,
  type MatchSetupValues,
} from "../../components/scoreboard/PreMatchSetupModal";
import { ScoreboardHeader } from "../../components/scoreboard/ScoreboardHeader";
import {
  createInitialTimer,
  formatCountdown,
  getRemainingMs,
  pauseTimer,
  resetTimer,
  startTimer,
  type TimerState,
} from "../../lib/scoreboard-timer";

type Side = "A" | "B";
type QueenChoice = "A" | "B" | "none";

interface BoardRecord {
  id: string;
  boardNumber: number;
  breakPlayer: Side;
  winner: Side;
  coinsLeft: number;
  queenCovered: QueenChoice;
  queenBonus: number;
  playerAPts: number;
  playerBPts: number;
}

interface DetailedMatchState {
  playerAName: string;
  playerBName: string;
  tossWinner: Side;
  maxBoards: number;
  timeLimitMinutes: 60 | 45 | 30;
  timer: TimerState;
  frames: BoardRecord[];
}

function createDefaultDetailedState(): DetailedMatchState {
  return {
    playerAName: "Player A",
    playerBName: "Player B",
    tossWinner: "A",
    maxBoards: 8,
    timeLimitMinutes: 60,
    timer: createInitialTimer(60),
    frames: [],
  };
}

function getBreakForBoard(boardNumber: number, tossWinner: Side): Side {
  const isOddBoard = boardNumber % 2 === 1;
  if (isOddBoard) return tossWinner;
  return tossWinner === "A" ? "B" : "A";
}

function formatQueenLabel(queenCovered: QueenChoice, bonus: number): string {
  if (queenCovered === "none") return "None (0)";
  return `Player ${queenCovered} (+${bonus})`;
}

export function DetailedScoreboardView() {
  const [match, setMatch] = useState<DetailedMatchState>(
    createDefaultDetailedState
  );
  const [now, setNow] = useState<number | null>(null);
  const [isSetupOpen, setIsSetupOpen] = useState(false);

  // Current board entry form state
  const [entryBoard, setEntryBoard] = useState<number>(1);
  const [boardWinner, setBoardWinner] = useState<Side>("A");
  const [coinsLeft, setCoinsLeft] = useState<number>(1);
  const [queenCovered, setQueenCovered] = useState<QueenChoice>("none");

  // Recompute countdown from endTimestamp while running
  useEffect(() => {
    if (!match.timer.isRunning) return;

    const tick = () => {
      const currentNow = Date.now();
      setNow(currentNow);
      if (getRemainingMs(match.timer, currentNow) <= 0) {
        setMatch((prev) => ({
          ...prev,
          timer: pauseTimer(prev.timer, currentNow),
        }));
      }
    };

    const immediate = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 250);

    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(interval);
    };
  }, [match.timer]);

  const displayMs =
    match.timer.isRunning && now !== null
      ? getRemainingMs(match.timer, now)
      : match.timer.remainingMs;

  // Totals derived from recorded frames (AGENTS.md §7)
  const { totalA, totalB, historyWithTotals } = useMemo(() => {
    const rows = match.frames.reduce<
      Array<BoardRecord & { runningA: number; runningB: number }>
    >((acc, frame) => {
      const prev = acc[acc.length - 1];
      const runningA = (prev?.runningA ?? 0) + frame.playerAPts;
      const runningB = (prev?.runningB ?? 0) + frame.playerBPts;
      return [...acc, { ...frame, runningA, runningB }];
    }, []);
    const last = rows[rows.length - 1];
    return {
      totalA: last?.runningA ?? 0,
      totalB: last?.runningB ?? 0,
      historyWithTotals: rows,
    };
  }, [match.frames]);

  const currentBreak = getBreakForBoard(entryBoard, match.tossWinner);
  const hasProgress =
    match.frames.length > 0 ||
    match.timer.isRunning ||
    displayMs < match.timer.durationMs;

  const handleToggleTimer = () => {
    const currentNow = Date.now();
    setNow(currentNow);
    setMatch((prev) => ({
      ...prev,
      timer: prev.timer.isRunning
        ? pauseTimer(prev.timer, currentNow)
        : startTimer(prev.timer, currentNow),
    }));
  };

  const handleResetMatch = () => {
    if (
      hasProgress &&
      !window.confirm(
        "Reset the detailed scoreboard, clear all recorded boards, and reset the timer?"
      )
    ) {
      return;
    }
    setMatch((prev) => ({
      ...prev,
      timer: resetTimer(prev.timer),
      frames: [],
    }));
    setEntryBoard(1);
    setCoinsLeft(1);
    setQueenCovered("none");
  };

  const handleStartNewMatch = (values: MatchSetupValues) => {
    setMatch({
      playerAName: values.playerAName,
      playerBName: values.playerBName,
      tossWinner: values.tossWinner,
      maxBoards: values.maxBoards,
      timeLimitMinutes: values.timeLimitMinutes,
      timer: createInitialTimer(values.timeLimitMinutes),
      frames: [],
    });
    setEntryBoard(1);
    setBoardWinner("A");
    setCoinsLeft(1);
    setQueenCovered("none");
    setIsSetupOpen(false);
  };

  const handleRecordBoard = () => {
    const winnerCurrentTotal = boardWinner === "A" ? totalA : totalB;
    const queenEligible =
      queenCovered === boardWinner && winnerCurrentTotal < 22;
    const queenBonus = queenEligible ? 3 : 0;
    const awardedPts = coinsLeft + queenBonus;

    const newRecord: BoardRecord = {
      id: `${Date.now()}-${entryBoard}`,
      boardNumber: entryBoard,
      breakPlayer: currentBreak,
      winner: boardWinner,
      coinsLeft,
      queenCovered,
      queenBonus,
      playerAPts: boardWinner === "A" ? awardedPts : 0,
      playerBPts: boardWinner === "B" ? awardedPts : 0,
    };

    setMatch((prev) => ({
      ...prev,
      frames: [...prev.frames, newRecord],
    }));
    setEntryBoard((prev) => Math.min(match.maxBoards, prev + 1));
    setCoinsLeft(1);
    setQueenCovered("none");
  };

  const handleUndoLastBoard = () => {
    if (match.frames.length === 0) return;
    const lastBoard = match.frames[match.frames.length - 1];
    setMatch((prev) => ({
      ...prev,
      frames: prev.frames.slice(0, -1),
    }));
    setEntryBoard(lastBoard.boardNumber);
  };

  return (
    <main className="w-full bg-light-surface text-deep-ink">
      <ScoreboardHeader
        activeMode="detailed"
        onOpenSetup={() => setIsSetupOpen(true)}
      />

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pb-10 sm:px-6 lg:px-8">
        <p className="rounded-[6px] border border-soft-neutral bg-soft-neutral/50 px-3.5 py-2 font-label text-xs font-normal leading-5 text-primary-navy">
          Preview mode — Sign-in and account match saving (SB-xxxx) will be
          enabled once authentication and database setup are connected.
        </p>

        {/* Zone A: Toss, break, countdown, auto-advanced board */}
        <section
          aria-label="Detailed match controls"
          className="grid grid-cols-1 items-center gap-5 rounded-[8px] border border-soft-neutral bg-gradient-to-t from-muted-slate to-soft-neutral px-5 py-4 lg:grid-cols-[240px_1fr_auto]"
        >
          <div className="flex flex-col gap-2">
            <div className="flex min-h-9 items-center justify-center rounded-[4px] border border-muted-slate bg-gradient-to-b from-brand-blue to-deep-ink px-3 py-2">
              <span className="font-label text-[11px] font-bold leading-4 tracking-[0.04em] text-soft-neutral uppercase">
                Toss Won: Player {match.tossWinner}
              </span>
            </div>

            <div className="flex items-center justify-center gap-2 rounded-[24px] bg-light-surface px-3 py-2">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-destructive"
              />
              <span className="font-label text-[11px] font-bold leading-4 tracking-[0.04em] text-deep-ink uppercase">
                Current Break: Player {currentBreak}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <p className="font-label text-xs font-bold leading-4 tracking-[0.04em] text-primary-navy uppercase sm:text-[13px]">
              Match Countdown
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <span className="font-display text-3xl font-normal leading-10 tracking-[0.02em] text-deep-ink tabular-nums sm:text-4xl">
                {formatCountdown(displayMs)}
              </span>

              <button
                type="button"
                onClick={handleToggleTimer}
                className="min-h-10 cursor-pointer rounded-[6px] border border-primary-navy bg-gradient-to-b from-brand-blue to-deep-ink px-3.5 py-2 font-label text-xs font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy sm:text-[13px]"
              >
                {match.timer.isRunning ? "Pause" : "Start"}
              </button>

              <button
                type="button"
                onClick={handleResetMatch}
                className="min-h-10 cursor-pointer rounded-[6px] border border-muted-slate bg-light-surface px-3.5 py-2 font-label text-xs font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy sm:text-[13px]"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <p className="font-label text-xs font-bold leading-4 tracking-[0.04em] text-primary-navy uppercase sm:text-[13px]">
              Current Board · Auto-Advanced
            </p>
            <span className="font-display text-xl font-normal leading-7 tracking-[0.03em] text-deep-ink uppercase whitespace-nowrap sm:text-2xl">
              Board {entryBoard} of {match.maxBoards}
            </span>
          </div>
        </section>

        {/* Zone B: Read-only Player score panels */}
        <section
          aria-label="Current match score totals"
          className="grid grid-cols-1 gap-5 md:grid-cols-2"
        >
          {(
            [
              { side: "A" as const, name: match.playerAName, total: totalA },
              { side: "B" as const, name: match.playerBName, total: totalB },
            ] as const
          ).map((player) => (
            <article
              key={player.side}
              className="flex flex-col items-center gap-1.5 rounded-[8px] border border-muted-slate bg-light-surface px-6 py-5 text-center uppercase"
            >
              <p className="font-label text-sm font-medium leading-5 tracking-[0.04em] text-deep-ink sm:text-base">
                Player {player.side}
              </p>
              <h2 className="font-display text-xl font-bold leading-7 tracking-[0.03em] text-deep-ink sm:text-2xl">
                {player.name}
              </h2>
              <p className="font-display text-6xl font-medium leading-none tracking-[0.02em] text-deep-ink tabular-nums sm:text-7xl">
                {String(player.total).padStart(2, "0")}
              </p>
              <span className="mt-1 font-label text-xs font-bold leading-4 text-deep-ink">
                Points
              </span>
            </article>
          ))}
        </section>

        {/* Current Board Entry */}
        <section
          aria-labelledby="board-entry-heading"
          className="flex flex-col gap-5 rounded-[6px] border border-muted-slate bg-light-surface p-5"
        >
          <h2
            id="board-entry-heading"
            className="font-bebas text-2xl font-normal leading-7 tracking-[0.03em] text-deep-ink uppercase"
          >
            Current Board Entry
          </h2>

          <div className="flex flex-col gap-1.5">
            <p className="font-label text-xs font-bold leading-5 tracking-[0.04em] text-primary-navy uppercase sm:text-[13px]">
              1 - Current Board
            </p>
            <div className="flex items-center gap-4">
              <span className="font-display text-xl font-medium leading-7 tracking-[0.03em] text-deep-ink uppercase sm:text-2xl">
                Board {entryBoard}
              </span>
              <button
                type="button"
                aria-label="Decrease board number"
                disabled={entryBoard <= 1}
                onClick={() => setEntryBoard((b) => Math.max(1, b - 1))}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] border border-muted-slate bg-light-surface font-bebas text-2xl leading-none text-deep-ink transition-colors hover:bg-soft-neutral/40 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
              >
                -
              </button>
              <button
                type="button"
                aria-label="Increase board number"
                disabled={entryBoard >= match.maxBoards}
                onClick={() =>
                  setEntryBoard((b) => Math.min(match.maxBoards, b + 1))
                }
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] border border-muted-slate bg-gradient-to-b from-brand-blue to-deep-ink font-bebas text-2xl leading-none text-light-surface transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
              >
                +
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr]">
            <div className="flex flex-col gap-2">
              <p className="font-label text-xs font-bold leading-5 tracking-[0.04em] text-primary-navy uppercase sm:text-[13px]">
                2 — Board Winner
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(["A", "B"] as const).map((side) => {
                  const isSelected = boardWinner === side;
                  return (
                    <button
                      key={side}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setBoardWinner(side)}
                      className={cn(
                        "min-h-10 cursor-pointer rounded-[4px] border px-3 py-2 font-label text-xs font-bold leading-5 tracking-[0.04em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy sm:text-[13px]",
                        isSelected
                          ? "border-brand-blue bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                          : "border-muted-slate bg-muted-slate text-deep-ink hover:opacity-90"
                      )}
                    >
                      Player {side}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <p className="font-label text-xs font-bold leading-5 tracking-[0.04em] text-primary-navy uppercase sm:text-[13px]">
                Coins Left
              </p>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((value) => {
                  const isSelected = coinsLeft === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setCoinsLeft(value)}
                      className={cn(
                        "inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[4px] border font-label text-xs font-bold leading-5 uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy sm:text-[13px]",
                        isSelected
                          ? "border-brand-blue bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                          : "border-muted-slate bg-muted-slate text-deep-ink hover:opacity-90"
                      )}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="font-label text-xs font-bold leading-5 tracking-[0.04em] text-primary-navy uppercase sm:text-[13px]">
              3 — Queen Covered
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "A" as const, label: "Player A (+3)" },
                  { id: "B" as const, label: "Player B (+3)" },
                  { id: "none" as const, label: "None" },
                ] as const
              ).map((option) => {
                const isSelected = queenCovered === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setQueenCovered(option.id)}
                    className={cn(
                      "min-h-10 cursor-pointer rounded-[4px] border px-4 py-2 font-label text-xs font-bold leading-5 tracking-[0.04em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy sm:text-[13px]",
                      isSelected
                        ? "border-brand-blue bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                        : "border-muted-slate bg-muted-slate text-deep-ink hover:opacity-90"
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <p className="font-label text-xs font-normal leading-5 text-deep-ink sm:text-[13px]">
              Rule: +0 Queen bonus once a player reaches 22+ points (or if covered
              by the non-winning player).
            </p>
          </div>

          <button
            type="button"
            onClick={handleRecordBoard}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-[4px] border border-brand-blue bg-gradient-to-b from-brand-blue to-deep-ink px-5 py-2.5 font-label text-xs font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface sm:text-[13px]"
          >
            Record Board {entryBoard} &amp; Update Score
          </button>
        </section>

        {/* Live Board-by-Board History Log */}
        <section
          aria-labelledby="board-history-heading"
          className="flex flex-col gap-4 rounded-[6px] border border-muted-slate bg-light-surface p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="board-history-heading"
              className="font-bebas text-2xl font-normal leading-7 tracking-[0.03em] text-deep-ink uppercase"
            >
              Live Board-by-Board History Log
            </h2>
            <button
              type="button"
              disabled={match.frames.length === 0}
              onClick={handleUndoLastBoard}
              className="min-h-9 cursor-pointer rounded-[4px] border border-muted-slate bg-gradient-to-b from-brand-blue to-deep-ink px-3.5 py-2 font-label text-xs font-bold leading-4 text-soft-neutral uppercase transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
            >
              Undo Last Board
            </button>
          </div>

          <div className="w-full overflow-x-auto rounded-[4px] border border-soft-neutral bg-background">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="h-11 bg-gradient-to-b from-brand-blue to-deep-ink">
                  <th
                    scope="col"
                    className="px-4 text-center font-label text-[11px] font-normal leading-4 text-soft-neutral uppercase"
                  >
                    Board
                  </th>
                  <th
                    scope="col"
                    className="px-4 font-label text-[11px] font-normal leading-4 text-soft-neutral uppercase"
                  >
                    Break (White)
                  </th>
                  <th
                    scope="col"
                    className="px-4 font-label text-[11px] font-normal leading-4 text-soft-neutral uppercase"
                  >
                    Queen Covered
                  </th>
                  <th
                    scope="col"
                    className="px-4 text-center font-label text-[11px] font-normal leading-4 text-soft-neutral uppercase"
                  >
                    Player A PTS
                  </th>
                  <th
                    scope="col"
                    className="px-4 text-center font-label text-[11px] font-normal leading-4 text-soft-neutral uppercase"
                  >
                    Player B PTS
                  </th>
                  <th
                    scope="col"
                    className="px-4 text-center font-label text-[11px] font-normal leading-4 text-soft-neutral uppercase"
                  >
                    Running Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {historyWithTotals.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center font-label text-sm font-normal text-primary-navy"
                    >
                      No boards recorded yet. Use Current Board Entry above to
                      record Board 1.
                    </td>
                  </tr>
                ) : (
                  historyWithTotals.map((row) => (
                    <tr
                      key={row.id}
                      className="h-11 border-b border-soft-neutral last:border-b-0"
                    >
                      <td className="px-4 text-center font-label text-sm font-normal text-deep-ink tabular-nums">
                        {row.boardNumber}
                      </td>
                      <td className="px-4 font-label text-sm font-normal text-deep-ink">
                        Player {row.breakPlayer}
                      </td>
                      <td className="px-4 font-label text-sm font-normal text-deep-ink">
                        {row.queenCovered === "none" ? (
                          <span>None (0)</span>
                        ) : (
                          <span className="inline-flex rounded-[4px] bg-muted-slate px-2.5 py-1 font-label text-xs font-bold text-deep-ink">
                            {formatQueenLabel(row.queenCovered, row.queenBonus)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 text-center font-label text-sm font-normal text-deep-ink tabular-nums">
                        {row.playerAPts > 0 ? `+${row.playerAPts}` : "0"}
                      </td>
                      <td className="px-4 text-center font-label text-sm font-normal text-deep-ink tabular-nums">
                        {row.playerBPts > 0 ? `+${row.playerBPts}` : "0"}
                      </td>
                      <td className="px-4 text-center font-label text-sm font-bold text-deep-ink tabular-nums">
                        {row.runningA} – {row.runningB}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <PreMatchSetupModal
        key={`${isSetupOpen}-${match.playerAName}-${match.playerBName}-${match.maxBoards}-${match.timeLimitMinutes}-${match.tossWinner}`}
        isOpen={isSetupOpen}
        initialValues={{
          playerAName: match.playerAName,
          playerBName: match.playerBName,
          timeLimitMinutes: match.timeLimitMinutes,
          maxBoards: match.maxBoards,
          tossWinner: match.tossWinner,
        }}
        showTossWinner
        confirmBeforeStart={hasProgress}
        onClose={() => setIsSetupOpen(false)}
        onStartMatch={handleStartNewMatch}
      />
    </main>
  );
}
