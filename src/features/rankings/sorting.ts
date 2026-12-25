import type { Gender, PlayerRankingRow, SortKey } from "./types";

/**
 * Filters and orders rows for the selected division and top list.
 * Preserves each row's database `rank` untouched (points, then score difference).
 */
export function getTopList(
  rows: readonly PlayerRankingRow[],
  gender: Gender,
  sortKey: SortKey
): PlayerRankingRow[] {
  const byGender = rows.filter((row) => row.gender === gender);
  const eligible =
    sortKey === "win_pct"
      ? byGender.filter((row) => row.matchesPlayed >= 3)
      : byGender;

  return [...eligible].sort((a, b) => {
    if (sortKey === "matches" && b.matchesPlayed !== a.matchesPlayed) {
      return b.matchesPlayed - a.matchesPlayed;
    }
    if (sortKey === "wins" && b.wins !== a.wins) {
      return b.wins - a.wins;
    }
    if (sortKey === "win_pct" && b.winPct !== a.winPct) {
      return b.winPct - a.winPct;
    }
    if (b.points !== a.points) {
      return b.points - a.points;
    }
    return b.scoreDiff - a.scoreDiff;
  });
}
