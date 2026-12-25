"use client";

import { useMemo, useState } from "react";
import { Pencil, Search, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  INITIAL_AUDIT_MATCHES,
  INITIAL_MATCH_DAY_NOTICE,
  INITIAL_ROSTER,
} from "./mock-admin-data";
import type {
  Division,
  MatchDayNotice,
  OfficialMatchRecord,
  RosterPlayer,
} from "./types";

function formatDateDisplay(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getOutcomeBadge(p1Score: number, p2Score: number): {
  label: string;
  variant: "win" | "draw" | "loss";
} {
  if (p1Score > p2Score) return { label: "Win +3", variant: "win" };
  if (p1Score === p2Score) return { label: "Draw +2", variant: "draw" };
  return { label: "Loss +1", variant: "loss" };
}

function buildResultPreview(
  p1Name: string,
  p1Score: number,
  p2Name: string,
  p2Score: number
): string {
  const diff = p1Score - p2Score;
  const p1First = p1Name.split(" ")[0] || p1Name;
  const p2First = p2Name.split(" ")[0] || p2Name;

  if (p1Score > p2Score) {
    return `Result Preview: ${p1Name} (${p1Score}) def. ${p2Name} (${p2Score}) → ${p1First} +3 PTS (+${diff} SD) | ${p2First} +1 PT (-${diff} SD)`;
  }
  if (p2Score > p1Score) {
    const absDiff = Math.abs(diff);
    return `Result Preview: ${p2Name} (${p2Score}) def. ${p1Name} (${p1Score}) → ${p1First} +1 PT (-${absDiff} SD) | ${p2First} +3 PTS (+${absDiff} SD)`;
  }
  return `Result Preview: ${p1Name} (${p1Score}) drew with ${p2Name} (${p2Score}) → ${p1First} +2 PTS (0 SD) | ${p2First} +2 PTS (0 SD)`;
}

export function AdminDashboardView() {
  const [roster, setRoster] = useState<RosterPlayer[]>(() => [
    ...INITIAL_ROSTER,
  ]);
  const [matches, setMatches] = useState<OfficialMatchRecord[]>(() => [
    ...INITIAL_AUDIT_MATCHES,
  ]);
  const [notice, setNotice] = useState<MatchDayNotice>(INITIAL_MATCH_DAY_NOTICE);

  // Match entry form state
  const [division, setDivision] = useState<Division>("boys");
  const [matchDate, setMatchDate] = useState("2026-11-28");
  const [player1Id, setPlayer1Id] = useState("p-b-1");
  const [player2Id, setPlayer2Id] = useState("p-b-2");
  const [player1ScoreInput, setPlayer1ScoreInput] = useState("25");
  const [player2ScoreInput, setPlayer2ScoreInput] = useState("18");
  const [editingMatchId, setEditingMatchId] = useState<string | null>(null);
  const [matchFormError, setMatchFormError] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  // Audit search state
  const [auditSearch, setAuditSearch] = useState("");

  // Roster manager state
  const [rosterDivision, setRosterDivision] = useState<Division>("boys");
  const [newPlayerName, setNewPlayerName] = useState("");
  const [newPlayerStudentId, setNewPlayerStudentId] = useState("");
  const [rosterError, setRosterError] = useState<string | null>(null);

  const activeDivisionPlayers = useMemo(
    () => roster.filter((p) => p.division === division && p.isActive),
    [roster, division]
  );

  const rosterDivisionPlayers = useMemo(
    () => roster.filter((p) => p.division === rosterDivision),
    [roster, rosterDivision]
  );

  const filteredMatches = useMemo(() => {
    const query = auditSearch.trim().toLowerCase();
    if (!query) return matches;
    return matches.filter((m) => {
      const divLabel = m.division === "boys" ? "boys' squad" : "girls' squad";
      return (
        formatDateDisplay(m.date).includes(query) ||
        m.player1Name.toLowerCase().includes(query) ||
        m.player2Name.toLowerCase().includes(query) ||
        divLabel.includes(query)
      );
    });
  }, [matches, auditSearch]);

  const boysCount = roster.filter((p) => p.division === "boys").length;
  const girlsCount = roster.filter((p) => p.division === "girls").length;

  const selectedP1 =
    activeDivisionPlayers.find((p) => p.id === player1Id) ??
    activeDivisionPlayers[0];
  const selectedP2 =
    activeDivisionPlayers.find((p) => p.id === player2Id) ??
    activeDivisionPlayers[1] ??
    activeDivisionPlayers[0];

  const parsedP1Score = Number.parseInt(player1ScoreInput, 10);
  const parsedP2Score = Number.parseInt(player2ScoreInput, 10);
  const scoresValid =
    !Number.isNaN(parsedP1Score) &&
    !Number.isNaN(parsedP2Score) &&
    parsedP1Score >= 0 &&
    parsedP1Score <= 25 &&
    parsedP2Score >= 0 &&
    parsedP2Score <= 25;

  const handleDivisionChange = (nextDivision: Division) => {
    setDivision(nextDivision);
    const nextPlayers = roster.filter(
      (p) => p.division === nextDivision && p.isActive
    );
    setPlayer1Id(nextPlayers[0]?.id ?? "");
    setPlayer2Id(nextPlayers[1]?.id ?? "");
    setMatchFormError(null);
  };

  const handleSubmitMatch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!matchDate) {
      setMatchFormError("Please select a match date.");
      return;
    }
    if (!selectedP1 || !selectedP2) {
      setMatchFormError("Both players must be active in the selected division.");
      return;
    }
    if (selectedP1.id === selectedP2.id) {
      setMatchFormError("Player 1 and Player 2 cannot be the same player.");
      return;
    }
    if (!scoresValid) {
      setMatchFormError("Final scores must be whole numbers between 0 and 25.");
      return;
    }

    setMatchFormError(null);

    if (editingMatchId) {
      setMatches((prev) =>
        prev.map((m) =>
          m.id === editingMatchId
            ? {
                ...m,
                date: matchDate,
                division,
                player1Id: selectedP1.id,
                player1Name: selectedP1.name,
                player1Score: parsedP1Score,
                player2Id: selectedP2.id,
                player2Name: selectedP2.name,
                player2Score: parsedP2Score,
              }
            : m
        )
      );
      setStatusFeedback(`Updated match ${editingMatchId} (preview mode).`);
      setEditingMatchId(null);
    } else {
      const nextId = `RM-${String(matches.length + 1).padStart(4, "0")}`;
      const newMatch: OfficialMatchRecord = {
        id: nextId,
        date: matchDate,
        division,
        player1Id: selectedP1.id,
        player1Name: selectedP1.name,
        player1Score: parsedP1Score,
        player2Id: selectedP2.id,
        player2Name: selectedP2.name,
        player2Score: parsedP2Score,
      };
      setMatches((prev) => [newMatch, ...prev]);
      setStatusFeedback(`Recorded match ${nextId} (preview mode).`);
    }
  };

  const handleEditMatch = (record: OfficialMatchRecord) => {
    setDivision(record.division);
    setMatchDate(record.date);
    setPlayer1Id(record.player1Id);
    setPlayer2Id(record.player2Id);
    setPlayer1ScoreInput(String(record.player1Score));
    setPlayer2ScoreInput(String(record.player2Score));
    setEditingMatchId(record.id);
    setMatchFormError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteMatch = (record: OfficialMatchRecord) => {
    if (
      !window.confirm(
        `Delete match ${record.player1Name} vs ${record.player2Name} (${formatDateDisplay(record.date)}) and recalculate standings?`
      )
    ) {
      return;
    }
    setMatches((prev) => prev.filter((m) => m.id !== record.id));
    if (editingMatchId === record.id) {
      setEditingMatchId(null);
    }
    setStatusFeedback(`Removed match ${record.id} (preview mode).`);
  };

  const handleExportCsv = () => {
    const header = "ID,Date,Division,Player 1,Score 1,Player 2,Score 2\n";
    const body = matches
      .map(
        (m) =>
          `${m.id},${m.date},${m.division},${m.player1Name},${m.player1Score},${m.player2Name},${m.player2Score}`
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sabra-carrom-match-history.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleTogglePlayerActive = (id: string) => {
    setRoster((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p))
    );
  };

  const handleEditPlayer = (player: RosterPlayer) => {
    const updatedName = window.prompt("Edit player name:", player.name);
    if (updatedName === null) return;
    const trimmed = updatedName.trim();
    if (!trimmed) return;
    setRoster((prev) =>
      prev.map((p) => (p.id === player.id ? { ...p, name: trimmed } : p))
    );
  };

  const handleSoftDeletePlayer = (player: RosterPlayer) => {
    if (
      !window.confirm(
        `Deactivate and remove ${player.name} from the active roster? Past match results are preserved.`
      )
    ) {
      return;
    }
    setRoster((prev) => prev.filter((p) => p.id !== player.id));
  };

  const handleAddPlayer = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = newPlayerName.trim();
    const trimmedId = newPlayerStudentId.trim();
    if (!trimmedName || !trimmedId) {
      setRosterError("Enter both player name and Student ID / Faculty.");
      return;
    }
    setRosterError(null);
    const newPlayer: RosterPlayer = {
      id: `p-${rosterDivision}-${Date.now()}`,
      name: trimmedName,
      studentIdOrFaculty: trimmedId,
      division: rosterDivision,
      isActive: true,
    };
    setRoster((prev) => [...prev, newPlayer]);
    setNewPlayerName("");
    setNewPlayerStudentId("");
  };

  const handleUpdateNotice = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusFeedback("Home page match-day notice updated (preview mode).");
  };

  const handleResetSeason = () => {
    if (
      !window.confirm(
        "Reset season standings? This will clear all logged matches in the current preview."
      )
    ) {
      return;
    }
    setMatches([]);
    setStatusFeedback("Season standings reset (preview mode).");
  };

  return (
    <main className="w-full bg-light-surface text-deep-ink">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-7 sm:px-6 lg:px-8">
        {/* Overview and season stats */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-display text-2xl font-normal leading-tight tracking-[0.03em] text-deep-ink uppercase sm:text-3xl">
              Admin Dashboard
            </h1>
            <p className="font-label text-sm font-normal leading-5 text-deep-ink sm:text-[15px]">
              Manage official results, player availability and match-day notices.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: "Boys Registered", value: boysCount },
              { label: "Girls Registered", value: girlsCount },
              { label: "Official Matches Logged", value: matches.length },
            ].map((stat) => (
              <article
                key={stat.label}
                className="flex flex-col gap-1.5 rounded-[8px] bg-gradient-to-t from-muted-slate to-soft-neutral p-4 text-deep-ink"
              >
                <p className="font-label text-[11px] font-bold leading-4 uppercase">
                  {stat.label}
                </p>
                <p className="font-display text-3xl font-normal leading-10 tracking-[0.03em] uppercase tabular-nums">
                  {stat.value}
                </p>
                <p className="font-label text-xs font-normal leading-4 sm:text-[13px]">
                  Awaiting season data
                </p>
              </article>
            ))}
          </div>

          <p className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
            Season totals pending • Match form, roster and audit rows use
            illustrative data (server-side Supabase Auth &amp; RLS required before
            production)
          </p>

          {statusFeedback && (
            <p
              role="status"
              className="rounded-[6px] border border-primary-navy/30 bg-soft-neutral/60 px-4 py-2.5 font-label text-sm font-normal text-deep-ink"
            >
              {statusFeedback}
            </p>
          )}
        </section>

        {/* Record Official Match Result */}
        <section
          aria-labelledby="record-match-heading"
          className="flex flex-col gap-5 rounded-[8px] border border-soft-neutral bg-light-surface p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="record-match-heading"
              className="font-display text-xl font-semibold leading-7 tracking-[0.03em] text-deep-ink uppercase sm:text-2xl"
            >
              {editingMatchId
                ? `Edit Match Result (${editingMatchId})`
                : "Record Official Match Result"}
            </h2>
            {editingMatchId && (
              <button
                type="button"
                onClick={() => setEditingMatchId(null)}
                className="cursor-pointer rounded-[4px] border border-muted-slate px-3 py-1.5 font-label text-xs font-bold text-deep-ink uppercase"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmitMatch} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
                  Division
                </span>
                <div className="grid grid-cols-2 overflow-hidden rounded-[4px]">
                  {(
                    [
                      { id: "boys" as const, label: "Boys' Squad" },
                      { id: "girls" as const, label: "Girls' Squad" },
                    ] as const
                  ).map((opt) => {
                    const isSelected = division === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleDivisionChange(opt.id)}
                        className={cn(
                          "min-h-10.5 cursor-pointer px-3 py-2.5 text-center font-label text-xs font-bold leading-5 tracking-[0.04em] uppercase transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-inset sm:text-[13px]",
                          isSelected
                            ? "bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                            : "bg-gradient-to-t from-muted-slate to-soft-neutral text-deep-ink hover:opacity-90"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
                  Match Date
                </span>
                <input
                  type="date"
                  value={matchDate}
                  onChange={(e) => setMatchDate(e.target.value)}
                  className="min-h-10.5 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2 font-label text-sm font-normal text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-3.5">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
                    Player 1
                  </span>
                  <select
                    value={selectedP1?.id ?? ""}
                    onChange={(e) => setPlayer1Id(e.target.value)}
                    className="min-h-10.5 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2 font-label text-sm font-normal text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                  >
                    {activeDivisionPlayers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
                    Player 1 Final Score (0–25)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    value={player1ScoreInput}
                    onChange={(e) => setPlayer1ScoreInput(e.target.value)}
                    className="min-h-10.5 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2 font-label text-sm font-medium text-deep-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-3.5">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
                    Player 2
                  </span>
                  <select
                    value={selectedP2?.id ?? ""}
                    onChange={(e) => setPlayer2Id(e.target.value)}
                    className="min-h-10.5 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2 font-label text-sm font-normal text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                  >
                    {activeDivisionPlayers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
                    Player 2 Final Score (0–25)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    value={player2ScoreInput}
                    onChange={(e) => setPlayer2ScoreInput(e.target.value)}
                    className="min-h-10.5 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2 font-label text-sm font-medium text-deep-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                  />
                </label>
              </div>
            </div>

            {matchFormError && (
              <p
                role="alert"
                className="rounded-[6px] border border-destructive/30 bg-destructive/10 px-3 py-2 font-label text-sm font-normal text-destructive"
              >
                {matchFormError}
              </p>
            )}

            <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-5">
              <div className="flex flex-1 items-center rounded-[6px] bg-gradient-to-t from-muted-slate to-soft-neutral px-4 py-3">
                <p className="font-label text-xs font-normal leading-5 text-deep-ink sm:text-sm">
                  {selectedP1 && selectedP2 && scoresValid
                    ? buildResultPreview(
                        selectedP1.name,
                        parsedP1Score,
                        selectedP2.name,
                        parsedP2Score
                      )
                    : "Enter valid players and scores (0–25) to preview points and score difference."}
                </p>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[6px] bg-gradient-to-b from-brand-blue to-deep-ink px-5 py-2.5 font-label text-xs font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface sm:text-[13px] lg:w-[300px] lg:shrink-0"
              >
                {editingMatchId
                  ? "Save Match Changes"
                  : "Submit Match & Update Rankings"}
              </button>
            </div>
          </form>
        </section>

        {/* Official Match History Audit Log */}
        <section
          aria-labelledby="audit-log-heading"
          className="overflow-hidden rounded-[8px] border border-soft-neutral bg-light-surface"
        >
          <div className="flex flex-col gap-2.5 p-5 sm:p-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <h2
                id="audit-log-heading"
                className="font-display text-xl font-semibold leading-7 tracking-[0.03em] text-deep-ink uppercase sm:text-2xl"
              >
                Official Match History Audit Log
              </h2>

              <label className="relative flex h-10.5 w-full items-center md:w-[320px]">
                <Search
                  className="pointer-events-none absolute left-3 size-4 text-deep-ink"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Search date, player or division"
                  aria-label="Search official match history"
                  className="h-full w-full rounded-[6px] border border-muted-slate bg-light-surface pl-9.5 pr-3 font-label text-sm font-normal text-deep-ink placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                />
              </label>
            </div>

            <p className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
              Illustrative matches • Outcome shown for Player 1
            </p>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="h-11 bg-gradient-to-t from-muted-slate to-soft-neutral">
                  <th
                    scope="col"
                    className="px-4 font-label text-xs font-bold leading-4 text-deep-ink uppercase"
                  >
                    Date
                  </th>
                  <th
                    scope="col"
                    className="px-4 font-label text-xs font-bold leading-4 text-deep-ink uppercase"
                  >
                    Division
                  </th>
                  <th
                    scope="col"
                    className="px-4 font-label text-xs font-bold leading-4 text-deep-ink uppercase"
                  >
                    Player 1
                  </th>
                  <th
                    scope="col"
                    className="px-4 text-center font-label text-xs font-bold leading-4 text-deep-ink uppercase"
                  >
                    Score
                  </th>
                  <th
                    scope="col"
                    className="px-4 font-label text-xs font-bold leading-4 text-deep-ink uppercase"
                  >
                    Player 2
                  </th>
                  <th
                    scope="col"
                    className="px-4 font-label text-xs font-bold leading-4 text-deep-ink uppercase"
                  >
                    Outcome
                  </th>
                  <th
                    scope="col"
                    className="px-4 font-label text-xs font-bold leading-4 text-deep-ink uppercase"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredMatches.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-8 text-center font-label text-sm font-normal text-primary-navy"
                    >
                      No official matches match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredMatches.map((row) => {
                    const outcome = getOutcomeBadge(
                      row.player1Score,
                      row.player2Score
                    );
                    return (
                      <tr
                        key={row.id}
                        className="h-13 border-b border-soft-neutral bg-light-surface"
                      >
                        <td className="px-4 font-label text-sm font-normal text-deep-ink tabular-nums">
                          {formatDateDisplay(row.date)}
                        </td>
                        <td className="px-4 font-label text-sm font-normal text-deep-ink">
                          {row.division === "boys"
                            ? "Boys' Squad"
                            : "Girls' Squad"}
                        </td>
                        <td className="px-4 font-label text-sm font-normal text-deep-ink">
                          {row.player1Name}
                        </td>
                        <td className="px-4 text-center font-label text-sm font-bold tracking-[0.04em] text-deep-ink uppercase tabular-nums">
                          {row.player1Score} – {row.player2Score}
                        </td>
                        <td className="px-4 font-label text-sm font-normal text-deep-ink">
                          {row.player2Name}
                        </td>
                        <td className="px-4">
                          <span
                            className={cn(
                              "inline-flex rounded-[4px] px-3 py-2 font-label text-xs font-bold leading-4 uppercase whitespace-nowrap",
                              outcome.variant === "loss"
                                ? "bg-muted-slate text-deep-ink"
                                : "bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                            )}
                          >
                            {outcome.label}
                          </span>
                        </td>
                        <td className="px-4">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => handleEditMatch(row)}
                              className="cursor-pointer font-label text-sm font-normal text-deep-ink whitespace-nowrap hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                            >
                              Edit
                            </button>
                            <span
                              aria-hidden="true"
                              className="h-4 w-px bg-muted-slate"
                            />
                            <button
                              type="button"
                              onClick={() => handleDeleteMatch(row)}
                              className="cursor-pointer font-label text-sm font-normal text-primary-navy whitespace-nowrap hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                            >
                              Delete &amp; Recalculate
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="font-label text-xs font-normal leading-5 text-deep-ink sm:text-sm">
              {filteredMatches.length} illustrative records shown • Replace
              sample records with official match data.
            </p>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-10.5 cursor-pointer items-center justify-center rounded-[4px] border border-muted-slate bg-light-surface px-4 py-2 font-label text-xs font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy sm:w-[240px] sm:text-[13px]"
            >
              Export Rankings (CSV/PDF)
            </button>
          </div>
        </section>

        {/* Player Roster Manager + Home Page Match-Day Notice Editor */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Player Roster Manager */}
          <article className="flex flex-col gap-4 rounded-[8px] border border-soft-neutral bg-light-surface px-5 py-6">
            <h2 className="font-display text-xl font-semibold leading-7 tracking-[0.03em] text-deep-ink uppercase sm:text-2xl">
              Player Roster Manager
            </h2>

            <div
              role="tablist"
              aria-label="Roster division"
              className="flex border-b border-soft-neutral"
            >
              {(
                [
                  { id: "boys" as const, label: "Boys" },
                  { id: "girls" as const, label: "Girls" },
                ] as const
              ).map((tab) => {
                const isSelected = rosterDivision === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setRosterDivision(tab.id)}
                    className={cn(
                      "cursor-pointer border-b-[3px] px-6 py-3 font-label text-sm font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy",
                      isSelected ? "border-primary-navy" : "border-transparent"
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col">
              {rosterDivisionPlayers.map((player) => (
                <div
                  key={player.id}
                  className="flex flex-col gap-3 border-b border-soft-neutral py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-label text-base font-normal leading-6 text-deep-ink">
                      {player.name}
                    </p>
                    <p className="font-label text-sm font-normal leading-5 text-deep-ink">
                      {player.studentIdOrFaculty}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={player.isActive}
                      aria-label={`Toggle ${player.name} active status`}
                      onClick={() => handleTogglePlayerActive(player.id)}
                      className="inline-flex cursor-pointer items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                    >
                      <span
                        className={cn(
                          "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors",
                          player.isActive ? "bg-deep-ink" : "bg-muted-slate"
                        )}
                      >
                        <span
                          className={cn(
                            "inline-block size-3.5 rounded-full bg-light-surface transition-transform",
                            player.isActive
                              ? "translate-x-4.5"
                              : "translate-x-1"
                          )}
                        />
                      </span>
                      <span className="w-14 text-left font-label text-sm font-normal leading-5 text-deep-ink">
                        {player.isActive ? "Active" : "Inactive"}
                      </span>
                    </button>

                    <button
                      type="button"
                      aria-label={`Edit ${player.name}`}
                      onClick={() => handleEditPlayer(player)}
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[4px] border border-soft-neutral text-deep-ink transition-colors hover:bg-soft-neutral/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      aria-label={`Deactivate ${player.name}`}
                      onClick={() => handleSoftDeletePlayer(player)}
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[4px] border border-soft-neutral text-deep-ink transition-colors hover:bg-soft-neutral/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddPlayer}
              className="flex flex-col gap-3 border-t border-soft-neutral pt-4"
            >
              <h3 className="font-display text-xl font-normal leading-7 tracking-[0.03em] text-deep-ink uppercase">
                + Add New Player
              </h3>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="flex flex-1 flex-col gap-2">
                  <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
                    Name
                  </span>
                  <input
                    type="text"
                    value={newPlayerName}
                    onChange={(e) => setNewPlayerName(e.target.value)}
                    placeholder="Player name"
                    className="min-h-12 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-3 font-label text-sm font-normal text-deep-ink placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                  />
                </label>

                <label className="flex flex-1 flex-col gap-2">
                  <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
                    Student ID / Faculty
                  </span>
                  <input
                    type="text"
                    value={newPlayerStudentId}
                    onChange={(e) => setNewPlayerStudentId(e.target.value)}
                    placeholder="ID / Faculty"
                    className="min-h-12 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-3 font-label text-sm font-normal text-deep-ink placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                  />
                </label>

                <button
                  type="submit"
                  className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[4px] bg-gradient-to-b from-brand-blue to-deep-ink px-4 py-3 font-label text-sm font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy sm:w-auto"
                >
                  Add
                </button>
              </div>

              {rosterError && (
                <p
                  role="alert"
                  className="font-label text-xs font-normal text-destructive"
                >
                  {rosterError}
                </p>
              )}
            </form>
          </article>

          {/* Home Page Match-Day Notice Editor */}
          <article className="flex flex-col gap-4 rounded-[8px] border border-soft-neutral bg-light-surface px-5 py-6">
            <h2 className="font-display text-xl font-semibold leading-7 tracking-[0.03em] text-deep-ink uppercase sm:text-2xl">
              Home Page Match-Day Notice Editor
            </h2>
            <p className="font-label text-sm font-normal leading-5 text-deep-ink">
              Edit the next ranking session and tournament countdown.
            </p>

            <form
              onSubmit={handleUpdateNotice}
              className="flex flex-col gap-5"
            >
              <label className="flex flex-col gap-2">
                <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
                  Next Ranking Session Date/Time
                </span>
                <input
                  type="text"
                  value={notice.sessionDateTime}
                  onChange={(e) =>
                    setNotice((prev) => ({
                      ...prev,
                      sessionDateTime: e.target.value,
                    }))
                  }
                  className="min-h-12 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-3 font-label text-sm font-normal text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
                  Venue
                </span>
                <input
                  type="text"
                  value={notice.venue}
                  onChange={(e) =>
                    setNotice((prev) => ({ ...prev, venue: e.target.value }))
                  }
                  className="min-h-12 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-3 font-label text-sm font-normal text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
                  Target Tournament Countdown Date
                </span>
                <input
                  type="date"
                  value={notice.tournamentDate}
                  onChange={(e) =>
                    setNotice((prev) => ({
                      ...prev,
                      tournamentDate: e.target.value,
                    }))
                  }
                  className="min-h-12 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-3 font-label text-sm font-normal text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                />
              </label>

              <button
                type="submit"
                className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[6px] border border-deep-ink bg-light-surface px-4 py-3 font-label text-sm font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
              >
                Update Home Notice
              </button>

              <p className="font-label text-sm font-normal leading-5 text-deep-ink">
                {notice.tournamentDate
                  ? `Target date: ${formatDateDisplay(notice.tournamentDate)}`
                  : "Tournament date not provided."}
              </p>
            </form>
          </article>
        </section>

        {/* Season Management */}
        <section className="flex flex-col gap-4 rounded-[8px] border border-soft-neutral px-7 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 text-deep-ink">
            <h2 className="font-display text-xl font-normal leading-7 tracking-[0.03em] uppercase">
              Season Management
            </h2>
            <p className="font-label text-sm font-normal leading-5">
              Season-wide changes are separated from daily match entry.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetSeason}
            className="inline-flex min-h-[52px] cursor-pointer items-center justify-center rounded-[6px] border border-deep-ink bg-light-surface px-5 py-4 font-label text-sm font-bold leading-5 tracking-[0.04em] text-primary-navy underline uppercase transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy sm:w-[280px] sm:shrink-0"
          >
            Reset Season Standings
          </button>
        </section>
      </div>
    </main>
  );
}
