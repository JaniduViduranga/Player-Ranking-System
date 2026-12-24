export type Division = "boys" | "girls";

export interface RosterPlayer {
  id: string;
  name: string;
  studentIdOrFaculty: string;
  division: Division;
  isActive: boolean;
}

export interface OfficialMatchRecord {
  id: string;
  date: string;
  division: Division;
  player1Id: string;
  player1Name: string;
  player1Score: number;
  player2Id: string;
  player2Name: string;
  player2Score: number;
}

export interface MatchDayNotice {
  sessionDateTime: string;
  venue: string;
  tournamentDate: string;
}
