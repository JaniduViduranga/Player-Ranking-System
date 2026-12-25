"use client";

import { useMemo, useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import {
  createRankingMatchAction,
  updateRankingMatchAction,
} from "../actions/match-actions";
import type {
  Division,
  GenderCode,
  OfficialMatchRecord,
  RosterPlayer,
} from "../types";

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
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

interface RankingMatchFormProps {
  players: RosterPlayer[];
  editingMatch: OfficialMatchRecord | null;
  onSaved: (record: OfficialMatchRecord, isEdit: boolean) => void;
  onCancelEdit: () => void;
}

export function RankingMatchForm({
  players,
  editingMatch,
  onSaved,
  onCancelEdit,
}: RankingMatchFormProps) {
  const [isPending, startTransition] = useTransition();
  const [division, setDivision] = useState<Division>(
    editingMatch?.division ?? "boys"
  );
  const [matchDate, setMatchDate] = useState(
    editingMatch?.date ?? getTodayIsoDate()
  );

  const initialGender: GenderCode =
    (editingMatch?.division ?? "boys") === "boys" ? "boy" : "girl";
  const initialActive = players.filter(
    (p) => p.gender === initialGender && p.isActive
  );

  const [player1Id, setPlayer1Id] = useState(
    editingMatch?.player1Id ?? initialActive[0]?.id ?? ""
  );
  const [player2Id, setPlayer2Id] = useState(
    editingMatch?.player2Id ?? initialActive[1]?.id ?? ""
  );
  const [player1ScoreInput, setPlayer1ScoreInput] = useState(
    editingMatch ? String(editingMatch.player1Score) : "25"
  );
  const [player2ScoreInput, setPlayer2ScoreInput] = useState(
    editingMatch ? String(editingMatch.player2Score) : "18"
  );
  const [matchFormError, setMatchFormError] = useState<string | null>(null);

  const selectablePlayers = useMemo(() => {
    const targetGender: GenderCode = division === "boys" ? "boy" : "girl";
    return players.filter(
      (p) =>
        p.gender === targetGender &&
        (p.isActive ||
          (editingMatch !== null &&
            (p.id === editingMatch.player1Id ||
              p.id === editingMatch.player2Id)))
    );
  }, [players, division, editingMatch]);

  const selectedP1 =
    selectablePlayers.find((p) => p.id === player1Id) ?? selectablePlayers[0];
  const selectedP2 =
    selectablePlayers.find((p) => p.id === player2Id) ??
    selectablePlayers[1] ??
    selectablePlayers[0];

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
    const targetGender: GenderCode = nextDivision === "boys" ? "boy" : "girl";
    const nextPlayers = players.filter(
      (p) => p.gender === targetGender && p.isActive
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
      setMatchFormError(
        "Two active players in the selected division are required."
      );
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
    const gender: GenderCode = division === "boys" ? "boy" : "girl";

    startTransition(async () => {
      if (editingMatch) {
        const result = await updateRankingMatchAction({
          matchId: editingMatch.id,
          gender,
          matchDate,
          player1Id: selectedP1.id,
          player2Id: selectedP2.id,
          player1Score: parsedP1Score,
          player2Score: parsedP2Score,
        });

        if (!result.ok) {
          setMatchFormError(result.error);
          return;
        }

        onSaved(
          {
            ...result.data,
            player1Name: selectedP1.fullName,
            player2Name: selectedP2.fullName,
          },
          true
        );
      } else {
        const result = await createRankingMatchAction({
          gender,
          matchDate,
          player1Id: selectedP1.id,
          player2Id: selectedP2.id,
          player1Score: parsedP1Score,
          player2Score: parsedP2Score,
        });

        if (!result.ok) {
          setMatchFormError(result.error);
          return;
        }

        onSaved(
          {
            ...result.data,
            player1Name: selectedP1.fullName,
            player2Name: selectedP2.fullName,
          },
          false
        );
      }
    });
  };

  return (
    <section
      aria-labelledby="match-entry-heading"
      className="flex flex-col gap-5 rounded-[8px] border border-soft-neutral bg-light-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="match-entry-heading"
          className="font-display text-xl font-semibold leading-7 tracking-[0.03em] text-deep-ink uppercase sm:text-2xl"
        >
          {editingMatch
            ? `Edit Official Ranking Match (${editingMatch.matchCode})`
            : "Enter Official Ranking Match"}
        </h2>

        {editingMatch && (
          <button
            type="button"
            disabled={isPending}
            onClick={onCancelEdit}
            className="cursor-pointer rounded-[4px] border border-muted-slate bg-light-surface px-3 py-1.5 font-label text-xs font-bold text-deep-ink uppercase hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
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
                    disabled={isPending}
                    aria-pressed={isSelected}
                    onClick={() => handleDivisionChange(opt.id)}
                    className={cn(
                      "min-h-10.5 cursor-pointer px-3 py-2.5 text-center font-label text-xs font-bold leading-5 tracking-[0.04em] uppercase transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60 sm:text-[13px]",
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
              disabled={isPending}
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
                disabled={isPending}
                className="min-h-10.5 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2 font-label text-sm font-normal text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
              >
                {selectablePlayers.length === 0 ? (
                  <option value="">No active players in this division</option>
                ) : (
                  selectablePlayers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName}
                      {p.isActive ? "" : " (Inactive)"}
                    </option>
                  ))
                )}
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
                disabled={isPending}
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
                disabled={isPending}
                className="min-h-10.5 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2 font-label text-sm font-normal text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
              >
                {selectablePlayers.length === 0 ? (
                  <option value="">No active players in this division</option>
                ) : (
                  selectablePlayers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName}
                      {p.isActive ? "" : " (Inactive)"}
                    </option>
                  ))
                )}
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
                disabled={isPending}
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
                    selectedP1.fullName,
                    parsedP1Score,
                    selectedP2.fullName,
                    parsedP2Score
                  )
                : "Enter valid players and scores (0–25) to preview points and score difference."}
            </p>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[6px] bg-gradient-to-b from-brand-blue to-deep-ink px-5 py-2.5 font-label text-xs font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface disabled:cursor-not-allowed disabled:opacity-60 sm:text-[13px] lg:w-[300px] lg:shrink-0"
          >
            {isPending
              ? "Saving..."
              : editingMatch
                ? "Save Match Changes"
                : "Submit Match & Update Rankings"}
          </button>
        </div>
      </form>
    </section>
  );
}
