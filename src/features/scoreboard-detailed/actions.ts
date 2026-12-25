"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { createClient } from "@/lib/supabase/server";
import type { TimerState } from "../../lib/scoreboard-timer";

type ActionResult<T = void> = [T] extends [void]
  ? { ok: true } | { ok: false; error: string }
  : { ok: true; data: T } | { ok: false; error: string };

async function requireAuthenticatedProfile() {
  const { user, profile } = await getCurrentProfile();
  if (!user || !profile) {
    return null;
  }
  return await createClient();
}

function formatScoreboardDbError(message: string, code?: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("scoreboard_matches_check")) {
    return "Player A and Player B must have different names.";
  }
  if (code === "23505" && lower.includes("frame_no")) {
    return "This board number has already been recorded for this match.";
  }
  if (lower.includes("row-level security") || code === "42501") {
    return "You do not have permission to modify this match.";
  }
  return message;
}

export async function startDetailedMatchAction(input: {
  playerAName: string;
  playerBName: string;
  tossWinner: "A" | "B";
  maxBoards: number;
  timeLimitMinutes: 60 | 45 | 30;
  timerState: TimerState;
}): Promise<ActionResult<{ id: string; matchCode: string }>> {
  const supabase = await requireAuthenticatedProfile();
  if (!supabase) {
    return {
      ok: false,
      error: "Please sign in and complete your profile first.",
    };
  }

  const p1 = input.playerAName.trim();
  const p2 = input.playerBName.trim();
  if (!p1 || !p2) {
    return { ok: false, error: "Both player names are required." };
  }
  if (p1.toLowerCase() === p2.toLowerCase()) {
    return {
      ok: false,
      error: "Player A and Player B must have different names.",
    };
  }

  const { data, error } = await supabase
    .from("scoreboard_matches")
    .insert({
      player1_name: p1,
      player2_name: p2,
      toss_winner: input.tossWinner,
      max_boards: input.maxBoards,
      time_limit_minutes: input.timeLimitMinutes,
      timer_state: input.timerState,
      status: "in_progress",
    })
    .select("id, match_code")
    .single();

  if (error) {
    return {
      ok: false,
      error: formatScoreboardDbError(error.message, error.code),
    };
  }

  revalidatePath("/profile");

  return {
    ok: true,
    data: {
      id: data.id,
      matchCode: data.match_code,
    },
  };
}

export async function updateTimerStateAction(
  matchId: string,
  timerState: TimerState
): Promise<ActionResult> {
  const supabase = await requireAuthenticatedProfile();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const { error } = await supabase
    .from("scoreboard_matches")
    .update({ timer_state: timerState })
    .eq("id", matchId)
    .is("deleted_at", null);

  if (error) {
    return {
      ok: false,
      error: formatScoreboardDbError(error.message, error.code),
    };
  }

  return { ok: true };
}

export async function recordFrameAction(input: {
  matchId: string;
  frameNo: number;
  breakPlayer: "A" | "B";
  winner: "A" | "B";
  coinsLeft: number;
  queenCovered: "A" | "B" | "none";
  queenBonus: number;
  player1Score: number;
  player2Score: number;
  timerState: TimerState;
}): Promise<
  ActionResult<{ frameId: string; player1Total: number; player2Total: number }>
> {
  const supabase = await requireAuthenticatedProfile();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const { data: frameRow, error: frameError } = await supabase
    .from("scoreboard_frames")
    .insert({
      scoreboard_match_id: input.matchId,
      frame_no: input.frameNo,
      break_player: input.breakPlayer,
      winner: input.winner,
      coins_left: input.coinsLeft,
      queen_covered: input.queenCovered,
      queen_bonus: input.queenBonus,
      player1_score: input.player1Score,
      player2_score: input.player2Score,
    })
    .select("id")
    .single();

  if (frameError) {
    return {
      ok: false,
      error: formatScoreboardDbError(frameError.message, frameError.code),
    };
  }

  await supabase
    .from("scoreboard_matches")
    .update({ timer_state: input.timerState })
    .eq("id", input.matchId)
    .is("deleted_at", null);

  const { data: totalsRow, error: totalsError } = await supabase
    .from("scoreboard_match_totals")
    .select("player1_total, player2_total")
    .eq("id", input.matchId)
    .single();

  if (totalsError) {
    return {
      ok: false,
      error: formatScoreboardDbError(totalsError.message, totalsError.code),
    };
  }

  revalidatePath("/profile");

  return {
    ok: true,
    data: {
      frameId: frameRow.id,
      player1Total: Number(totalsRow.player1_total ?? 0),
      player2Total: Number(totalsRow.player2_total ?? 0),
    },
  };
}

export async function undoLastFrameAction(input: {
  matchId: string;
  frameNo: number;
  timerState: TimerState;
}): Promise<ActionResult<{ player1Total: number; player2Total: number }>> {
  const supabase = await requireAuthenticatedProfile();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const { error: deleteError } = await supabase
    .from("scoreboard_frames")
    .delete()
    .eq("scoreboard_match_id", input.matchId)
    .eq("frame_no", input.frameNo);

  if (deleteError) {
    return {
      ok: false,
      error: formatScoreboardDbError(deleteError.message, deleteError.code),
    };
  }

  await supabase
    .from("scoreboard_matches")
    .update({ timer_state: input.timerState })
    .eq("id", input.matchId)
    .is("deleted_at", null);

  const { data: totalsRow, error: totalsError } = await supabase
    .from("scoreboard_match_totals")
    .select("player1_total, player2_total")
    .eq("id", input.matchId)
    .single();

  if (totalsError) {
    return {
      ok: false,
      error: formatScoreboardDbError(totalsError.message, totalsError.code),
    };
  }

  revalidatePath("/profile");

  return {
    ok: true,
    data: {
      player1Total: Number(totalsRow.player1_total ?? 0),
      player2Total: Number(totalsRow.player2_total ?? 0),
    },
  };
}

export async function finishDetailedMatchAction(input: {
  matchId: string;
  timerState: TimerState;
}): Promise<
  ActionResult<{
    player1Total: number;
    player2Total: number;
    winner: string | null;
  }>
> {
  const supabase = await requireAuthenticatedProfile();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const { error: updateError } = await supabase
    .from("scoreboard_matches")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
      timer_state: input.timerState,
    })
    .eq("id", input.matchId)
    .is("deleted_at", null);

  if (updateError) {
    return {
      ok: false,
      error: formatScoreboardDbError(updateError.message, updateError.code),
    };
  }

  const { data: totalsRow, error: totalsError } = await supabase
    .from("scoreboard_match_totals")
    .select("player1_total, player2_total, winner")
    .eq("id", input.matchId)
    .single();

  if (totalsError) {
    return {
      ok: false,
      error: formatScoreboardDbError(totalsError.message, totalsError.code),
    };
  }

  revalidatePath("/profile");

  return {
    ok: true,
    data: {
      player1Total: Number(totalsRow.player1_total ?? 0),
      player2Total: Number(totalsRow.player2_total ?? 0),
      winner: totalsRow.winner ?? null,
    },
  };
}

export async function resetDetailedMatchAction(input: {
  matchId: string;
  timerState: TimerState;
}): Promise<ActionResult> {
  const supabase = await requireAuthenticatedProfile();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const { error: framesError } = await supabase
    .from("scoreboard_frames")
    .delete()
    .eq("scoreboard_match_id", input.matchId);

  if (framesError) {
    return {
      ok: false,
      error: formatScoreboardDbError(framesError.message, framesError.code),
    };
  }

  const { error: matchError } = await supabase
    .from("scoreboard_matches")
    .update({
      status: "in_progress",
      completed_at: null,
      timer_state: input.timerState,
    })
    .eq("id", input.matchId)
    .is("deleted_at", null);

  if (matchError) {
    return {
      ok: false,
      error: formatScoreboardDbError(matchError.message, matchError.code),
    };
  }

  revalidatePath("/profile");

  return { ok: true };
}
