import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  DetailedScoreboardView,
  type InitialDetailedMatch,
} from "../../../features/scoreboard-detailed/DetailedScoreboardView";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { createClient } from "@/lib/supabase/server";
import {
  createInitialTimer,
  type TimerState,
} from "../../../lib/scoreboard-timer";

export const metadata: Metadata = {
  title: "Detailed ICF Scoreboard | Sabra Carrom Portal",
  description:
    "Frame-by-frame ICF carrom scoreboard with automatic totals and board history.",
};

function parseTimerState(
  raw: unknown,
  timeLimitMinutes: 60 | 45 | 30
): TimerState {
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (
      typeof obj.durationMs === "number" &&
      typeof obj.remainingMs === "number" &&
      typeof obj.isRunning === "boolean"
    ) {
      return {
        durationMs: obj.durationMs,
        remainingMs: obj.remainingMs,
        endTimestamp:
          typeof obj.endTimestamp === "number" ? obj.endTimestamp : null,
        isRunning: obj.isRunning,
      };
    }
  }
  return createInitialTimer(timeLimitMinutes);
}

async function DetailedScoreboardContent({
  searchParams,
}: {
  searchParams: Promise<{ matchId?: string | string[] }>;
}) {
  const { user, profile } = await getCurrentProfile();

  if (!user) {
    redirect("/login?next=/scoreboard/detailed");
  }

  if (!profile) {
    redirect("/profile");
  }

  const params = await searchParams;
  const rawMatchId = Array.isArray(params.matchId)
    ? params.matchId[0]
    : params.matchId;

  let initialMatch: InitialDetailedMatch | null = null;
  let initialError: string | null = null;

  if (rawMatchId) {
    const supabase = await createClient();
    const [matchResult, totalsResult, framesResult] = await Promise.all([
      supabase
        .from("scoreboard_matches")
        .select(
          "id, match_code, player1_name, player2_name, toss_winner, max_boards, time_limit_minutes, timer_state, status"
        )
        .eq("id", rawMatchId)
        .is("deleted_at", null)
        .maybeSingle(),
      supabase
        .from("scoreboard_match_totals")
        .select("player1_total, player2_total, winner")
        .eq("id", rawMatchId)
        .maybeSingle(),
      supabase
        .from("scoreboard_frames")
        .select(
          "id, frame_no, break_player, winner, coins_left, queen_covered, queen_bonus, player1_score, player2_score"
        )
        .eq("scoreboard_match_id", rawMatchId)
        .order("frame_no", { ascending: true }),
    ]);

    if (matchResult.error || !matchResult.data) {
      initialError =
        "That saved match could not be found or you do not have access to it.";
    } else {
      const m = matchResult.data;
      const timeLimit: 60 | 45 | 30 =
        m.time_limit_minutes === 45 || m.time_limit_minutes === 30
          ? m.time_limit_minutes
          : 60;

      initialMatch = {
        matchId: m.id,
        matchCode: m.match_code,
        playerAName: m.player1_name,
        playerBName: m.player2_name,
        tossWinner: m.toss_winner === "B" ? "B" : "A",
        maxBoards: m.max_boards,
        timeLimitMinutes: timeLimit,
        timer: parseTimerState(m.timer_state, timeLimit),
        status: m.status === "completed" ? "completed" : "in_progress",
        winner: totalsResult.data?.winner ?? null,
        player1Total: Number(totalsResult.data?.player1_total ?? 0),
        player2Total: Number(totalsResult.data?.player2_total ?? 0),
        frames: (framesResult.data ?? []).map((f) => ({
          id: f.id,
          boardNumber: f.frame_no,
          breakPlayer: f.break_player === "B" ? "B" : "A",
          winner: f.winner === "B" ? "B" : "A",
          coinsLeft: Number(f.coins_left ?? 0),
          queenCovered:
            f.queen_covered === "A" || f.queen_covered === "B"
              ? f.queen_covered
              : "none",
          queenBonus: Number(f.queen_bonus ?? 0),
          playerAPts: Number(f.player1_score ?? 0),
          playerBPts: Number(f.player2_score ?? 0),
        })),
      };
    }
  }

  return (
    <DetailedScoreboardView
      key={initialMatch?.matchId ?? "new-match"}
      initialMatch={initialMatch}
      initialError={initialError}
    />
  );
}

export default function DetailedScoreboardPage({
  searchParams,
}: {
  searchParams: Promise<{ matchId?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-light-surface px-4 py-10 text-deep-ink">
          <p className="font-label text-sm text-primary-navy">
            Loading Detailed Scoreboard...
          </p>
        </main>
      }
    >
      <DetailedScoreboardContent searchParams={searchParams} />
    </Suspense>
  );
}
