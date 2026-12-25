export type Division = "boys" | "girls";
export type GenderCode = "boy" | "girl";

export interface RosterPlayer {
  id: string;
  profileId: string;
  studentId: string;
  fullName: string;
  gender: GenderCode;
  batch: string;
  isActive: boolean;
}

export interface RegisteredProfileMatch {
  id: string;
  studentId: string;
  fullName: string;
  gender: GenderCode;
  batch: string;
  alreadyPlayer: boolean;
}

export interface OfficialMatchRecord {
  id: string;
  matchCode: string;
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
