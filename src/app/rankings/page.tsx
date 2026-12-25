import { Suspense } from "react";
import type { Metadata } from "next";
import { createPublicClient } from "@/lib/supabase/public";
import { RankingsView } from "@/features/rankings/RankingsView";
import type { PlayerRankingRow } from "@/features/rankings/types";
import RankingsLoading from "./loading";

export const metadata: Metadata = {
  title: "Official Squad Rankings | Sabra Carrom Portal",
  description:
    "View official Sabaragamuwa University boys' and girls' carrom squad rankings.",
};

interface PlayerStatsDbRow {
  player_id: string;
  name: string;
  gender: "boy" | "girl";
  matches: number | string;
  wins: number | string;
  draws: number | string;
  losses: number | string;
  win_pct: number | string;
  score_diff: number | string;
  points: number | string;
  rank: number | string;
}

function mapPlayerStatsRow(row: PlayerStatsDbRow): PlayerRankingRow {
  return {
    id: String(row.player_id),
    rank: Number(row.rank),
    name: String(row.name),
    gender: row.gender === "girl" ? "girls" : "boys",
    matchesPlayed: Number(row.matches),
    wins: Number(row.wins),
    draws: Number(row.draws),
    losses: Number(row.losses),
    winPct: Number(row.win_pct),
    scoreDiff: Number(row.score_diff),
    points: Number(row.points),
  };
}

async function RankingsData() {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("player_stats")
    .select(
      "player_id, name, gender, matches, wins, draws, losses, win_pct, score_diff, points, rank"
    );

  if (error) {
    throw new Error(error.message);
  }

  const rows: PlayerRankingRow[] = ((data ?? []) as PlayerStatsDbRow[]).map(
    mapPlayerStatsRow
  );

  return <RankingsView rows={rows} />;
}

export default function RankingsPage() {
  return (
    <Suspense fallback={<RankingsLoading />}>
      <RankingsData />
    </Suspense>
  );
}
