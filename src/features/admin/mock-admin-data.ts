import type {
  MatchDayNotice,
  OfficialMatchRecord,
  RosterPlayer,
} from "./types";

export const INITIAL_ROSTER: readonly RosterPlayer[] = [
  {
    id: "p-b-1",
    name: "Kasun Perera",
    studentIdOrFaculty: "Student ID / Faculty pending",
    division: "boys",
    isActive: true,
  },
  {
    id: "p-b-2",
    name: "Nuwan Silva",
    studentIdOrFaculty: "Student ID / Faculty pending",
    division: "boys",
    isActive: true,
  },
  {
    id: "p-b-3",
    name: "Chamod Wijesinghe",
    studentIdOrFaculty: "Student ID / Faculty pending",
    division: "boys",
    isActive: true,
  },
  {
    id: "p-b-4",
    name: "Dinuka Jayasinghe",
    studentIdOrFaculty: "Student ID / Faculty pending",
    division: "boys",
    isActive: false,
  },
  {
    id: "p-g-1",
    name: "Tharushi Fernando",
    studentIdOrFaculty: "Student ID / Faculty pending",
    division: "girls",
    isActive: true,
  },
  {
    id: "p-g-2",
    name: "Isuri Jayawardena",
    studentIdOrFaculty: "Student ID / Faculty pending",
    division: "girls",
    isActive: true,
  },
  {
    id: "p-g-3",
    name: "Nethmi Rajapaksha",
    studentIdOrFaculty: "Student ID / Faculty pending",
    division: "girls",
    isActive: true,
  },
];

export const INITIAL_AUDIT_MATCHES: readonly OfficialMatchRecord[] = [
  {
    id: "RM-0003",
    date: "2026-11-28",
    division: "boys",
    player1Id: "p-b-1",
    player1Name: "Kasun Perera",
    player1Score: 25,
    player2Id: "p-b-2",
    player2Name: "Nuwan Silva",
    player2Score: 18,
  },
  {
    id: "RM-0002",
    date: "2026-11-21",
    division: "girls",
    player1Id: "p-g-1",
    player1Name: "Tharushi Fernando",
    player1Score: 21,
    player2Id: "p-g-2",
    player2Name: "Isuri Jayawardena",
    player2Score: 21,
  },
  {
    id: "RM-0001",
    date: "2026-11-14",
    division: "boys",
    player1Id: "p-b-2",
    player1Name: "Nuwan Silva",
    player1Score: 18,
    player2Id: "p-b-1",
    player2Name: "Kasun Perera",
    player2Score: 25,
  },
];

export const INITIAL_MATCH_DAY_NOTICE: MatchDayNotice = {
  sessionDateTime: "Saturday, 9:00 AM",
  venue: "Indoor Sports Complex",
  tournamentDate: "",
};
