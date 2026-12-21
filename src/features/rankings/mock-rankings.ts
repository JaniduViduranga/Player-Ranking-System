import type { Gender, PlayerRankingRow, SortKey } from "./types";

/**
 * TEMPORARY PLACEHOLDER DATA until Supabase (`player_stats` view) is connected.
 * Once Supabase is wired, replace this import in `src/app/rankings/page.tsx`
 * with a server-side query to `player_stats`.
 */
const MOCK_BOYS_RANKINGS: readonly PlayerRankingRow[] = [
  {
    id: "b-1",
    rank: 1,
    name: "Kavindu Perera",
    gender: "boys",
    matchesPlayed: 12,
    wins: 9,
    draws: 2,
    losses: 1,
    winPct: 75.0,
    scoreDiff: 68,
    points: 32,
  },
  {
    id: "b-2",
    rank: 2,
    name: "Dinuka Jayasinhe",
    gender: "boys",
    matchesPlayed: 12,
    wins: 8,
    draws: 2,
    losses: 2,
    winPct: 66.7,
    scoreDiff: 52,
    points: 30,
  },
  {
    id: "b-3",
    rank: 3,
    name: "Malith Fernando",
    gender: "boys",
    matchesPlayed: 10,
    wins: 8,
    draws: 1,
    losses: 1,
    winPct: 80.0,
    scoreDiff: 61,
    points: 27,
  },
  {
    id: "b-4",
    rank: 4,
    name: "Tharindu Senanayake",
    gender: "boys",
    matchesPlayed: 12,
    wins: 6,
    draws: 3,
    losses: 3,
    winPct: 50.0,
    scoreDiff: 18,
    points: 27,
  },
  {
    id: "b-5",
    rank: 5,
    name: "Chamod Wijesinha",
    gender: "boys",
    matchesPlayed: 10,
    wins: 6,
    draws: 1,
    losses: 3,
    winPct: 60.0,
    scoreDiff: 24,
    points: 23,
  },
  {
    id: "b-6",
    rank: 6,
    name: "Pasindu Dissanayaka",
    gender: "boys",
    matchesPlayed: 10,
    wins: 4,
    draws: 3,
    losses: 3,
    winPct: 40.0,
    scoreDiff: 14,
    points: 21,
  },
  {
    id: "b-7",
    rank: 7,
    name: "Janidu Viduranga",
    gender: "boys",
    matchesPlayed: 2,
    wins: 2,
    draws: 0,
    losses: 0,
    winPct: 100.0,
    scoreDiff: 19,
    points: 6,
  },
];

const MOCK_GIRLS_RANKINGS: readonly PlayerRankingRow[] = [
  {
    id: "g-1",
    rank: 1,
    name: "Nethmi Rajapaksha",
    gender: "girls",
    matchesPlayed: 11,
    wins: 9,
    draws: 1,
    losses: 1,
    winPct: 81.8,
    scoreDiff: 64,
    points: 30,
  },
  {
    id: "g-2",
    rank: 2,
    name: "Sanduni Bandara",
    gender: "girls",
    matchesPlayed: 11,
    wins: 8,
    draws: 1,
    losses: 2,
    winPct: 72.7,
    scoreDiff: 45,
    points: 28,
  },
  {
    id: "g-3",
    rank: 3,
    name: "Hiruni Wickramasinghe",
    gender: "girls",
    matchesPlayed: 10,
    wins: 7,
    draws: 1,
    losses: 2,
    winPct: 70.0,
    scoreDiff: 39,
    points: 25,
  },
  {
    id: "g-4",
    rank: 3,
    name: "Dilini Rathnayake",
    gender: "girls",
    matchesPlayed: 10,
    wins: 6,
    draws: 3,
    losses: 1,
    winPct: 60.0,
    scoreDiff: 39,
    points: 25,
  },
  {
    id: "g-5",
    rank: 5,
    name: "Kavisha Amarasinghe",
    gender: "girls",
    matchesPlayed: 9,
    wins: 5,
    draws: 1,
    losses: 3,
    winPct: 55.6,
    scoreDiff: 12,
    points: 20,
  },
  {
    id: "g-6",
    rank: 6,
    name: "Thilini Gunasekara",
    gender: "girls",
    matchesPlayed: 2,
    wins: 1,
    draws: 1,
    losses: 0,
    winPct: 50.0,
    scoreDiff: 8,
    points: 5,
  },
];

export const INITIAL_MOCK_RANKINGS: readonly PlayerRankingRow[] = [
  ...MOCK_BOYS_RANKINGS,
  ...MOCK_GIRLS_RANKINGS,
];

/**
 * Temporary client-side ordering for mock data only.
 * In production, `player_stats` in Supabase provides these sorted lists.
 */
export function getMockTopList(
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
