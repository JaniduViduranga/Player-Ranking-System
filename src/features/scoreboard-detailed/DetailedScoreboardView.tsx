"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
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
import {
  finishDetailedMatchAction,
  recordFrameAction,
  resetDetailedMatchAction,
  startDetailedMatchAction,
  undoLastFrameAction,
  updateTimerStateAction,
} from "./actions";

type Side = "A" | "B";
type QueenChoice = "A" | "B" | "none";

export interface BoardRecord {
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

export interface InitialDetailedMatch {
  matchId: string;
  matchCode: string;
  playerAName: string;
  playerBName: string;
  tossWinner: Side;
  maxBoards: number;
  timeLimitMinutes: 60 | 45 | 30;
  timer: TimerState;
  status: "in_progress" | "completed";
  winner: string | null;
  player1Total: number;
  player2Total: number;
  frames: BoardRecord[];
}

interface DetailedMatchState {
  matchId: string | null;
  matchCode: string | null;
  playerAName: string;
  playerBName: string;
  tossWinner: Side;
  maxBoards: number;
  timeLimitMinutes: 60 | 45 | 30;
  timer: TimerState;
  status: "in_progress" | "completed";
  winner: string | null;
  dbTotalA: number | null;
  dbTotalB: number | null;
  frames: BoardRecord[];
}

function createDefaultDetailedState(): DetailedMatchState {
  return {
    matchId: null,
    matchCode: null,
    playerAName: "Player A",
    playerBName: "Player B",
    tossWinner: "A",
    maxBoards: 8,
    timeLimitMinutes: 60,
    timer: createInitialTimer(60),
    status: "in_progress",
    winner: null,
    dbTotalA: null,
    dbTotalB: null,
    frames: [],
  };
}

function createFromInitial(initial: InitialDetailedMatch): DetailedMatchState {
  return {
    matchId: initial.matchId,
    matchCode: initial.matchCode,
    playerAName: initial.playerAName,
    playerBName: initial.playerBName,
    tossWinner: initial.tossWinner,
    maxBoards: initial.maxBoards,
    timeLimitMinutes: initial.timeLimitMinutes,
    timer: initial.timer,
    status: initial.status,
    winner: initial.winner,
    dbTotalA: initial.player1Total,
    dbTotalB: initial.player2Total,
    frames: initial.frames,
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

interface DetailedScoreboardViewProps {
  initialMatch?: InitialDetailedMatch | null;
  initialError?: string | null;
}

export function DetailedScoreboardView({
  initialMatch = null,
  initialError = null,
}: DetailedScoreboardViewProps) {
  const [match, setMatch] = useState<DetailedMatchState>(() =>
    initialMatch ? createFromInitial(initialMatch) : createDefaultDetailedState()
  );
  const [now, setNow] = useState<number | null>(null);
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(initialError);
  const [isPending, startTransition] = useTransition();

  // Current board entry form state
  const [entryBoard, setEntryBoard] = useState<number>(() => {
    if (!initialMatch) return 1;
    const lastBoardNo =
      initialMatch.frames[initialMatch.frames.length - 1]?.boardNumber ?? 0;
    return Math.min(initialMatch.maxBoards, lastBoardNo + 1);
  });
  const [boardWinner, setBoardWinner] = useState<Side>("A");
  const [coinsLeft, setCoinsLeft] = useState<number>(1);
  const [queenCovered, setQueenCovered] = useState<QueenChoice>("none");

  const isCompleted = match.status === "completed";

  // Recompute countdown from endTimestamp while running
  useEffect(() => {
    if (!match.timer.isRunning) return;

    const tick = () => {
      const currentNow = Date.now();
      setNow(currentNow);
      if (getRemainingMs(match.timer, currentNow) <= 0) {
        const paused = pauseTimer(match.timer, currentNow);
        setMatch((prev) => ({
          ...prev,
          timer: paused,
        }));
        if (match.matchId) {
          void updateTimerStateAction(match.matchId, paused);
        }
      }
    };

    const immediate = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 250);

    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(interval);
    };
  }, [match.timer, match.matchId]);

  const displayMs =
    match.timer.isRunning && now !== null
      ? getRemainingMs(match.timer, now)
      : match.timer.remainingMs;

  // Running totals derived from frames + DB totals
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
      totalA: match.dbTotalA ?? last?.runningA ?? 0,
      totalB: match.dbTotalB ?? last?.runningB ?? 0,
      historyWithTotals: rows,
    };
  }, [match.frames, match.dbTotalA, match.dbTotalB]);

  const currentBreak = getBreakForBoard(entryBoard, match.tossWinner);
  const hasProgress =
    match.frames.length > 0 ||
    match.timer.isRunning ||
    displayMs < match.timer.durationMs;

  const handleToggleTimer = () => {
    if (isCompleted) return;
    const currentNow = Date.now();
    setNow(currentNow);
    const nextTimer = match.timer.isRunning
      ? pauseTimer(match.timer, currentNow)
      : startTimer(match.timer, currentNow);

    setMatch((prev) => ({
      ...prev,
      timer: nextTimer,
    }));

    if (match.matchId) {
      startTransition(async () => {
        const res = await updateTimerStateAction(match.matchId!, nextTimer);
        if (!res.ok) setActionError(res.error);
      });
    }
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

    const nextTimer = resetTimer(match.timer);
    setActionError(null);

    if (match.matchId) {
      startTransition(async () => {
        const res = await resetDetailedMatchAction({
          matchId: match.matchId!,
          timerState: nextTimer,
        });
        if (!res.ok) {
          setActionError(res.error);
          return;
        }
        setMatch((prev) => ({
          ...prev,
          timer: nextTimer,
          status: "in_progress",
          winner: null,
          dbTotalA: 0,
          dbTotalB: 0,
          frames: [],
        }));
        setEntryBoard(1);
        setCoinsLeft(1);
        setQueenCovered("none");
      });
    } else {
      setMatch((prev) => ({
        ...prev,
        timer: nextTimer,
        frames: [],
      }));
      setEntryBoard(1);
      setCoinsLeft(1);
      setQueenCovered("none");
    }
  };

  const handleStartNewMatch = (values: MatchSetupValues) => {
    setActionError(null);
    const nextTimer = createInitialTimer(values.timeLimitMinutes);

    startTransition(async () => {
      const result = await startDetailedMatchAction({
        playerAName: values.playerAName,
        playerBName: values.playerBName,
        tossWinner: values.tossWinner,
        maxBoards: values.maxBoards,
        timeLimitMinutes: values.timeLimitMinutes,
        timerState: nextTimer,
      });

      if (!result.ok) {
        setActionError(result.error);
        return;
      }

      setMatch({
        matchId: result.data.id,
        matchCode: result.data.matchCode,
        playerAName: values.playerAName,
        playerBName: values.playerBName,
        tossWinner: values.tossWinner,
        maxBoards: values.maxBoards,
        timeLimitMinutes: values.timeLimitMinutes,
        timer: nextTimer,
        status: "in_progress",
        winner: null,
        dbTotalA: 0,
        dbTotalB: 0,
        frames: [],
      });
      setEntryBoard(1);
      setBoardWinner("A");
      setCoinsLeft(1);
      setQueenCovered("none");
      setIsSetupOpen(false);
    });
  };

  const handleRecordBoard = () => {
    if (isCompleted) return;
    setActionError(null);

    const winnerCurrentTotal = boardWinner === "A" ? totalA : totalB;
    const queenEligible =
      queenCovered === boardWinner && winnerCurrentTotal < 22;
    const queenBonus = queenEligible ? 3 : 0;
    const awardedPts = coinsLeft + queenBonus;
    const player1Score = boardWinner === "A" ? awardedPts : 0;
    const player2Score = boardWinner === "B" ? awardedPts : 0;
    const snapshotTimer = match.timer.isRunning
      ? {
        ...match.timer,
        remainingMs: getRemainingMs(match.timer, Date.now()),
      }
      : match.timer;

    startTransition(async () => {
      let activeMatchId = match.matchId;
      let activeMatchCode = match.matchCode;

      if (!activeMatchId) {
        const startRes = await startDetailedMatchAction({
          playerAName: match.playerAName,
          playerBName: match.playerBName,
          tossWinner: match.tossWinner,
          maxBoards: match.maxBoards,
          timeLimitMinutes: match.timeLimitMinutes,
          timerState: snapshotTimer,
        });
        if (!startRes.ok) {
          setActionError(startRes.error);
          return;
        }
        activeMatchId = startRes.data.id;
        activeMatchCode = startRes.data.matchCode;
      }

      const frameRes = await recordFrameAction({
        matchId: activeMatchId,
        frameNo: entryBoard,
        breakPlayer: currentBreak,
        winner: boardWinner,
        coinsLeft,
        queenCovered,
        queenBonus,
        player1Score,
        player2Score,
        timerState: snapshotTimer,
      });

      if (!frameRes.ok) {
        setActionError(frameRes.error);
        return;
      }

      const newRecord: BoardRecord = {
        id: frameRes.data.frameId,
        boardNumber: entryBoard,
        breakPlayer: currentBreak,
        winner: boardWinner,
        coinsLeft,
        queenCovered,
        queenBonus,
        playerAPts: player1Score,
        playerBPts: player2Score,
      };

      setMatch((prev) => ({
        ...prev,
        matchId: activeMatchId,
        matchCode: activeMatchCode,
        dbTotalA: frameRes.data.player1Total,
        dbTotalB: frameRes.data.player2Total,
        frames: [...prev.frames, newRecord],
      }));
      setEntryBoard((prev) => Math.min(match.maxBoards, prev + 1));
      setCoinsLeft(1);
      setQueenCovered("none");
    });
  };

  const handleUndoLastBoard = () => {
    if (isCompleted || match.frames.length === 0) return;
    setActionError(null);
    const lastBoard = match.frames[match.frames.length - 1];

    if (!match.matchId) {
      setMatch((prev) => ({
        ...prev,
        frames: prev.frames.slice(0, -1),
      }));
      setEntryBoard(lastBoard.boardNumber);
      return;
    }

    const snapshotTimer = match.timer.isRunning
      ? {
        ...match.timer,
        remainingMs: getRemainingMs(match.timer, Date.now()),
      }
      : match.timer;

    startTransition(async () => {
      const undoRes = await undoLastFrameAction({
        matchId: match.matchId!,
        frameNo: lastBoard.boardNumber,
        timerState: snapshotTimer,
      });

      if (!undoRes.ok) {
        setActionError(undoRes.error);
        return;
      }

      setMatch((prev) => ({
        ...prev,
        dbTotalA: undoRes.data.player1Total,
        dbTotalB: undoRes.data.player2Total,
        frames: prev.frames.slice(0, -1),
      }));
      setEntryBoard(lastBoard.boardNumber);
    });
  };

  const handleFinishMatch = () => {
    if (isCompleted || !match.matchId) return;
    if (
      !window.confirm(
        `Finish match ${match.matchCode ?? ""} and lock final result?`
      )
    ) {
      return;
    }

    setActionError(null);
    const paused = match.timer.isRunning
      ? pauseTimer(match.timer, Date.now())
      : match.timer;

    startTransition(async () => {
      const finishRes = await finishDetailedMatchAction({
        matchId: match.matchId!,
        timerState: paused,
      });

      if (!finishRes.ok) {
        setActionError(finishRes.error);
        return;
      }

      setMatch((prev) => ({
        ...prev,
        timer: paused,
        status: "completed",
        winner: finishRes.data.winner,
        dbTotalA: finishRes.data.player1Total,
        dbTotalB: finishRes.data.player2Total,
      }));
    });
  };

  return (
    <main className="w-full bg-light-surface text-deep-ink">
      <ScoreboardHeader
        activeMode="detailed"
        onOpenSetup={() => setIsSetupOpen(true)}
      />

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pb-10 sm:px-6 lg:px-8">
        {/* Match ID / Status bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-soft-neutral bg-soft-neutral/40 px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-label text-xs font-bold tracking-[0.04em] text-deep-ink uppercase">
              {match.matchCode
                ? `Match ${match.matchCode}`
                : "New Match (Click Match Setup or Record Board to Save)"}
            </span>
            {match.matchCode && (
              <span
                className={cn(
                  "inline-flex rounded-full px-2.5 py-0.5 font-label text-[11px] font-bold uppercase",
                  isCompleted
                    ? "bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                    : "border border-primary-navy/30 bg-light-surface text-primary-navy"
                )}
              >
                {isCompleted ? "Completed" : "In Progress"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/profile"
              className="font-label text-xs font-semibold text-primary-navy hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
            >
              My Matches
            </Link>
            {match.matchId && !isCompleted && (
              <button
                type="button"
                disabled={isPending}
                onClick={handleFinishMatch}
                className="cursor-pointer rounded-[4px] bg-gradient-to-b from-brand-blue to-deep-ink px-3.5 py-1.5 font-label text-xs font-bold tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:opacity-60"
              >
                Finish Match
              </button>
            )}
          </div>
        </div>

        {isCompleted && (
          <div
            role="status"
            className="rounded-[8px] border border-primary-navy/30 bg-gradient-to-t from-muted-slate to-soft-neutral px-5 py-4 text-center"
          >
            <p className="font-label text-xs font-bold tracking-[0.04em] text-primary-navy uppercase">
              Final Match Result
            </p>
            <p className="mt-1 font-display text-2xl font-bold tracking-[0.03em] text-deep-ink uppercase">
              {match.winner === "Draw"
                ? `Match Drawn (${totalA} – ${totalB})`
                : `Winner: ${match.winner} (${totalA} – ${totalB})`}
            </p>
          </div>
        )}

        {actionError && (
          <p
            role="alert"
            className="rounded-[6px] border border-destructive/30 bg-destructive/10 px-4 py-2.5 font-label text-sm font-normal text-destructive"
          >
            {actionError}
          </p>
        )}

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
                disabled={isCompleted || isPending}
                onClick={handleToggleTimer}
                className="min-h-10 cursor-pointer rounded-[6px] border border-primary-navy bg-gradient-to-b from-brand-blue to-deep-ink px-3.5 py-2 font-label text-xs font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:cursor-not-allowed disabled:opacity-60 sm:text-[13px]"
              >
                {match.timer.isRunning ? "Pause" : "Start"}
              </button>

              <button
                type="button"
                disabled={isPending}
                onClick={handleResetMatch}
                className="min-h-10 cursor-pointer rounded-[6px] border border-muted-slate bg-light-surface px-3.5 py-2 font-label text-xs font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:cursor-not-allowed disabled:opacity-60 sm:text-[13px]"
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
            <span className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
              Board Winner
            </span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  { side: "A" as const, label: `Player A (${match.playerAName})` },
                  { side: "B" as const, label: `Player B (${match.playerBName})` },
                ] as const
              ).map((opt) => {
                const isSelected = boardWinner === opt.side;
                return (
                  <button
                    key={opt.side}
                    type="button"
                    disabled={isCompleted || isPending}
                    aria-pressed={isSelected}
                    onClick={() => setBoardWinner(opt.side)}
                    className={cn(
                      "min-h-10.5 cursor-pointer rounded-[4px] border px-4 py-2 font-label text-xs font-bold leading-4 tracking-[0.04em] uppercase transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:cursor-not-allowed disabled:opacity-60 sm:text-[13px]",
                      isSelected
                        ? "border-transparent bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                        : "border-muted-slate bg-light-surface text-deep-ink hover:bg-soft-neutral/40"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
              Opponent&apos;s Coins Left on Board
            </span>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-9">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                const isSelected = coinsLeft === num;
                return (
                  <button
                    key={num}
                    type="button"
                    disabled={isCompleted || isPending}
                    aria-pressed={isSelected}
                    onClick={() => setCoinsLeft(num)}
                    className={cn(
                      "min-h-11 cursor-pointer rounded-[4px] border font-display text-lg font-medium leading-none tracking-[0.03em] tabular-nums transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:cursor-not-allowed disabled:opacity-60 sm:text-xl",
                      isSelected
                        ? "border-transparent bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                        : "border-muted-slate bg-light-surface text-deep-ink hover:bg-soft-neutral/40"
                    )}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
              Queen Covered (+3 PTS if Winner &lt; 22)
            </span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(
                [
                  { id: "A" as const, label: "Player A" },
                  { id: "B" as const, label: "Player B" },
                  { id: "none" as const, label: "None / Not Covered" },
                ] as const
              ).map((opt) => {
                const isSelected = queenCovered === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isCompleted || isPending}
                    aria-pressed={isSelected}
                    onClick={() => setQueenCovered(opt.id)}
                    className={cn(
                      "min-h-10.5 cursor-pointer rounded-[4px] border px-4 py-2 font-label text-xs font-bold leading-4 tracking-[0.04em] uppercase transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:cursor-not-allowed disabled:opacity-60 sm:text-[13px]",
                      isSelected
                        ? "border-transparent bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                        : "border-muted-slate bg-light-surface text-deep-ink hover:bg-soft-neutral/40"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row">
            <button
              type="button"
              disabled={isCompleted || isPending}
              onClick={handleRecordBoard}
              className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-[4px] bg-gradient-to-b from-brand-blue to-deep-ink px-5 py-2.5 font-label text-xs font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface disabled:cursor-not-allowed disabled:opacity-60 sm:text-[13px]"
            >
              {isPending ? "Saving..." : `Record Board ${entryBoard}`}
            </button>

            <button
              type="button"
              onClick={handleUndoLastBoard}
              disabled={isCompleted || match.frames.length === 0 || isPending}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[4px] border border-muted-slate bg-light-surface px-5 py-2.5 font-label text-xs font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:cursor-not-allowed disabled:opacity-50 sm:w-[210px] sm:text-[13px]"
            >
              Undo Last Board
            </button>
          </div>
        </section>

        {/* Board-by-Board History */}
        <section
          aria-labelledby="board-history-heading"
          className="overflow-hidden rounded-[6px] border border-muted-slate bg-light-surface"
        >
          <div className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <h2
              id="board-history-heading"
              className="font-bebas text-2xl font-normal leading-7 tracking-[0.03em] text-deep-ink uppercase"
            >
              Board-By-Board History
            </h2>
            <p className="font-label text-xs font-bold leading-4 text-primary-navy uppercase">
              {match.frames.length} / {match.maxBoards} Boards Recorded
            </p>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="h-10 bg-gradient-to-b from-brand-blue to-deep-ink">
                  <th
                    scope="col"
                    className="px-4 text-center font-label text-[11px] font-normal leading-4 text-soft-neutral uppercase"
                  >
                    Board #
                  </th>
                  <th
                    scope="col"
                    className="px-4 font-label text-[11px] font-normal leading-4 text-soft-neutral uppercase"
                  >
                    Break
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
