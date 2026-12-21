export interface TimerState {
  durationMs: number;
  remainingMs: number;
  endTimestamp: number | null;
  isRunning: boolean;
}

export function createInitialTimer(minutes = 60): TimerState {
  const durationMs = minutes * 60 * 1000;
  return {
    durationMs,
    remainingMs: durationMs,
    endTimestamp: null,
    isRunning: false,
  };
}

/**
 * Recompute remaining milliseconds from `endTimestamp` so a page refresh
 * or closed browser tab never drifts.
 */
export function getRemainingMs(timer: TimerState, now: number): number {
  if (!timer.isRunning || timer.endTimestamp === null) {
    return Math.max(0, timer.remainingMs);
  }
  return Math.max(0, timer.endTimestamp - now);
}

export function startTimer(timer: TimerState, now = Date.now()): TimerState {
  const remaining = getRemainingMs(timer, now);
  if (remaining <= 0) {
    return { ...timer, remainingMs: 0, endTimestamp: null, isRunning: false };
  }
  return {
    ...timer,
    remainingMs: remaining,
    endTimestamp: now + remaining,
    isRunning: true,
  };
}

export function pauseTimer(timer: TimerState, now = Date.now()): TimerState {
  const remaining = getRemainingMs(timer, now);
  return {
    ...timer,
    remainingMs: remaining,
    endTimestamp: null,
    isRunning: false,
  };
}

export function resetTimer(timer: TimerState): TimerState {
  return {
    ...timer,
    remainingMs: timer.durationMs,
    endTimestamp: null,
    isRunning: false,
  };
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.ceil(Math.max(0, ms) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
