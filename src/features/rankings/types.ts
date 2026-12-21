export type Gender = "boys" | "girls";

export type SortKey = "points" | "matches" | "wins" | "win_pct";

/**
 * Public ranking row shaped to match the planned Supabase `player_stats` view.
 * Student ID is intentionally omitted (NFR-2 / AGENTS.md §7).
 */
export interface PlayerRankingRow {
  id: string;
  rank: number;
  name: string;
  gender: Gender;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  winPct: number;
  scoreDiff: number;
  points: number;
}
