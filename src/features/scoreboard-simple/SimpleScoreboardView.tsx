"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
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

const STORAGE_KEY = "sabra-carrom-simple-scoreboard-v1";

interface SimpleMatchState {
  playerAName: string;
  playerBName: string;
  scoreA: number;
  scoreB: number;
  currentBoard: number;
  maxBoards: number;
  timeLimitMinutes: 60 | 45 | 30;
  timer: TimerState;
}

const DEFAULT_STATE: SimpleMatchState = {
  playerAName: "Player A",
  playerBName: "Player B",
  scoreA: 0,
  scoreB: 0,
  currentBoard: 1,
  maxBoards: 8,
  timeLimitMinutes: 60,
  timer: createInitialTimer(60),
};

function parseSavedState(raw: string | null): SimpleMatchState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const obj = parsed as Record<string, unknown>;

    if (
      typeof obj.playerAName !== "string" ||
      typeof obj.playerBName !== "string" ||
      typeof obj.scoreA !== "number" ||
      typeof obj.scoreB !== "number" ||
      typeof obj.currentBoard !== "number" ||
      typeof obj.maxBoards !== "number" ||
      typeof obj.timer !== "object" ||
      obj.timer === null
    ) {
      return null;
    }

    const timerObj = obj.timer as Record<string, unknown>;
    if (
      typeof timerObj.durationMs !== "number" ||
      typeof timerObj.remainingMs !== "number" ||
      typeof timerObj.isRunning !== "boolean" ||
      (timerObj.endTimestamp !== null && typeof timerObj.endTimestamp !== "number")
    ) {
      return null;
    }

    const timeLimitMinutes =
      obj.timeLimitMinutes === 30 ||
      obj.timeLimitMinutes === 45 ||
      obj.timeLimitMinutes === 60
        ? obj.timeLimitMinutes
        : 60;

    return {
      playerAName: obj.playerAName,
      playerBName: obj.playerBName,
      scoreA: Math.max(0, obj.scoreA),
      scoreB: Math.max(0, obj.scoreB),
      currentBoard: Math.max(1, obj.currentBoard),
      maxBoards: Math.min(20, Math.max(1, obj.maxBoards)),
      timeLimitMinutes,
      timer: {
        durationMs: Math.max(0, timerObj.durationMs),
        remainingMs: Math.max(0, timerObj.remainingMs),
        endTimestamp: timerObj.endTimestamp as number | null,
        isRunning: timerObj.isRunning,
      },
    };
  } catch {
    return null;
  }
}

// External localStorage store so SSR/hydration stays consistent without effect setState.
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedSnapshot: SimpleMatchState = DEFAULT_STATE;

function subscribeToMatch(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getMatchSnapshot(): SimpleMatchState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    cachedSnapshot = parseSavedState(raw) ?? DEFAULT_STATE;
    return cachedSnapshot;
  } catch {
    return DEFAULT_STATE;
  }
}

function getServerSnapshot(): SimpleMatchState {
  return DEFAULT_STATE;
}

function writeMatchState(next: SimpleMatchState): void {
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedSnapshot = next;
  } catch {
    cachedSnapshot = next;
  }
  listeners.forEach((listener) => listener());
}

function clearMatchStorage(next: SimpleMatchState): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    cachedRaw = null;
    cachedSnapshot = next;
  } catch {
    cachedSnapshot = next;
  }
  listeners.forEach((listener) => listener());
}

export function SimpleScoreboardView() {
  const match = useSyncExternalStore(
    subscribeToMatch,
    getMatchSnapshot,
    getServerSnapshot
  );
  const [now, setNow] = useState<number | null>(null);
  const [isSetupOpen, setIsSetupOpen] = useState(false);

  // Tick every 250ms while running; remaining time is always derived from endTimestamp.
  useEffect(() => {
    if (!match.timer.isRunning) return;

    const tick = () => {
      const currentNow = Date.now();
      setNow(currentNow);
      if (getRemainingMs(match.timer, currentNow) <= 0) {
        writeMatchState({
          ...match,
          timer: pauseTimer(match.timer, currentNow),
        });
      }
    };

    const immediate = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 250);

    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(interval);
    };
  }, [match]);

  const displayMs =
    match.timer.isRunning && now !== null
      ? getRemainingMs(match.timer, now)
      : match.timer.remainingMs;

  const hasProgress =
    match.scoreA > 0 ||
    match.scoreB > 0 ||
    match.currentBoard > 1 ||
    match.timer.isRunning ||
    displayMs < match.timer.durationMs;

  const handleToggleTimer = () => {
    const currentNow = Date.now();
    setNow(currentNow);
    writeMatchState({
      ...match,
      timer: match.timer.isRunning
        ? pauseTimer(match.timer, currentNow)
        : startTimer(match.timer, currentNow),
    });
  };

  const handleResetMatch = () => {
    if (
      hasProgress &&
      !window.confirm("Reset the scoreboard, board counter, and timer?")
    ) {
      return;
    }
    clearMatchStorage({
      ...match,
      scoreA: 0,
      scoreB: 0,
      currentBoard: 1,
      timer: resetTimer(match.timer),
    });
  };

  const handleStartNewMatch = (values: MatchSetupValues) => {
    clearMatchStorage({
      playerAName: values.playerAName,
      playerBName: values.playerBName,
      scoreA: 0,
      scoreB: 0,
      currentBoard: 1,
      maxBoards: values.maxBoards,
      timeLimitMinutes: values.timeLimitMinutes,
      timer: createInitialTimer(values.timeLimitMinutes),
    });
    setIsSetupOpen(false);
  };

  const adjustScore = (player: "A" | "B", delta: number) => {
    writeMatchState({
      ...match,
      scoreA: player === "A" ? Math.max(0, match.scoreA + delta) : match.scoreA,
      scoreB: player === "B" ? Math.max(0, match.scoreB + delta) : match.scoreB,
    });
  };

  const adjustBoard = (delta: number) => {
    writeMatchState({
      ...match,
      currentBoard: Math.min(
        match.maxBoards,
        Math.max(1, match.currentBoard + delta)
      ),
    });
  };

  return (
    <main className="w-full bg-light-surface text-deep-ink">
      <ScoreboardHeader
        activeMode="simple"
        onOpenSetup={() => setIsSetupOpen(true)}
      />

      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 pb-12 sm:px-8 lg:px-16">
        {/* Zone A: Match controls */}
        <section
          aria-label="Match controls"
          className="grid grid-cols-1 gap-6 rounded-[8px] border border-soft-neutral bg-gradient-to-t from-muted-slate to-soft-neutral px-6 py-5 lg:grid-cols-2"
        >
          <div className="flex flex-col items-center gap-3">
            <p className="font-label text-sm font-bold leading-5 tracking-[0.04em] text-primary-navy uppercase">
              Match Countdown
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span
                aria-live="off"
                className="font-display text-4xl font-normal leading-14 tracking-[0.02em] text-deep-ink tabular-nums sm:text-5xl"
              >
                {formatCountdown(displayMs)}
              </span>

              <button
                type="button"
                onClick={handleToggleTimer}
                className="min-h-12 cursor-pointer rounded-[6px] border border-muted-slate bg-light-surface px-4 py-3 font-label text-sm font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
              >
                {match.timer.isRunning ? "Pause" : "Start"}
              </button>

              <button
                type="button"
                onClick={handleResetMatch}
                className="min-h-12 cursor-pointer rounded-[6px] border border-muted-slate bg-gradient-to-b from-brand-blue to-deep-ink px-4 py-3 font-label text-sm font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3">
            <p className="font-label text-sm font-bold leading-5 tracking-[0.04em] text-primary-navy uppercase">
              Current Board · Manual
            </p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                aria-label="Previous board"
                disabled={match.currentBoard <= 1}
                onClick={() => adjustBoard(-1)}
                className="inline-flex h-12 w-16 cursor-pointer items-center justify-center rounded-[6px] border border-muted-slate bg-light-surface font-bebas text-[40px] leading-12 tracking-[0.03em] text-deep-ink transition-colors hover:bg-soft-neutral/40 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy sm:w-20"
              >
                -
              </button>

              <span className="font-display text-xl font-normal leading-9 tracking-[0.03em] text-deep-ink uppercase whitespace-nowrap sm:text-[28px]">
                Board {match.currentBoard} of {match.maxBoards}
              </span>

              <button
                type="button"
                aria-label="Next board"
                disabled={match.currentBoard >= match.maxBoards}
                onClick={() => adjustBoard(1)}
                className="inline-flex h-12 w-16 cursor-pointer items-center justify-center rounded-[6px] border border-muted-slate bg-gradient-to-b from-brand-blue to-deep-ink font-bebas text-[40px] leading-12 tracking-[0.03em] text-light-surface transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy sm:w-20"
              >
                +
              </button>
            </div>
          </div>
        </section>

        {/* Zone B: Player score panels */}
        <section
          aria-label="Player scores"
          className="grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          {(
            [
              { side: "A" as const, name: match.playerAName, score: match.scoreA },
              { side: "B" as const, name: match.playerBName, score: match.scoreB },
            ] as const
          ).map((player) => (
            <article
              key={player.side}
              className="flex flex-col items-center gap-3 rounded-[8px] border border-soft-neutral bg-light-surface p-8 text-center"
            >
              <div className="flex flex-col gap-2 uppercase">
                <p className="font-label text-xl font-bold leading-5 tracking-[0.04em] text-deep-ink">
                  Player {player.side}
                </p>
                <h2 className="font-display text-2xl font-bold leading-9 tracking-[0.03em] text-deep-ink sm:text-[28px]">
                  {player.name}
                </h2>
              </div>

              <div className="flex flex-col items-center uppercase">
                <p className="font-display text-[96px] font-medium leading-none tracking-[0.02em] text-deep-ink tabular-nums sm:text-[112px] sm:leading-[128px]">
                  {String(player.score).padStart(2, "0")}
                </p>
                <span className="font-label text-xs font-bold leading-4 text-deep-ink">
                  Points
                </span>
              </div>

              <div className="mt-2 flex items-center gap-4">
                <button
                  type="button"
                  aria-label={`Subtract 1 point from ${player.name}`}
                  disabled={player.score <= 0}
                  onClick={() => adjustScore(player.side, -1)}
                  className="inline-flex size-20 cursor-pointer items-center justify-center rounded-[6px] border border-muted-slate bg-light-surface font-display text-4xl font-normal text-deep-ink transition-colors hover:bg-soft-neutral/40 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                >
                  -
                </button>
                <button
                  type="button"
                  aria-label={`Add 1 point to ${player.name}`}
                  onClick={() => adjustScore(player.side, 1)}
                  className="inline-flex size-20 cursor-pointer items-center justify-center rounded-[6px] border border-primary-navy bg-gradient-to-b from-brand-blue to-deep-ink font-display text-4xl font-normal text-light-surface transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                >
                  +
                </button>
              </div>
            </article>
          ))}
        </section>
      </div>

      <PreMatchSetupModal
        key={`${isSetupOpen}-${match.playerAName}-${match.playerBName}-${match.maxBoards}-${match.timeLimitMinutes}`}
        isOpen={isSetupOpen}
        initialValues={{
          playerAName: match.playerAName,
          playerBName: match.playerBName,
          timeLimitMinutes: match.timeLimitMinutes,
          maxBoards: match.maxBoards,
          tossWinner: "A",
        }}
        confirmBeforeStart={hasProgress}
        onClose={() => setIsSetupOpen(false)}
        onStartMatch={handleStartNewMatch}
      />
    </main>
  );
}
