"use client";

import { useMemo, useState, useTransition } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { softDeleteRankingMatchAction } from "../actions/match-actions";
import type { OfficialMatchRecord } from "../types";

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

interface MatchHistoryTableProps {
  matches: OfficialMatchRecord[];
  onEditMatch: (record: OfficialMatchRecord) => void;
  onDeletedMatch: (matchId: string, matchCode: string) => void;
}

export function MatchHistoryTable({
  matches,
  onEditMatch,
  onDeletedMatch,
}: MatchHistoryTableProps) {
  const [auditSearch, setAuditSearch] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredMatches = useMemo(() => {
    const query = auditSearch.trim().toLowerCase();
    if (!query) return matches;
    return matches.filter((m) => {
      const divLabel = m.division === "boys" ? "boys' squad" : "girls' squad";
      return (
        m.matchCode.toLowerCase().includes(query) ||
        formatDateDisplay(m.date).includes(query) ||
        m.player1Name.toLowerCase().includes(query) ||
        m.player2Name.toLowerCase().includes(query) ||
        divLabel.includes(query)
      );
    });
  }, [matches, auditSearch]);

  const handleDeleteMatch = (record: OfficialMatchRecord) => {
    if (
      !window.confirm(
        `Delete match ${record.matchCode} (${record.player1Name} vs ${record.player2Name}, ${formatDateDisplay(record.date)}) and recalculate standings?`
      )
    ) {
      return;
    }

    setDeleteError(null);
    startTransition(async () => {
      const result = await softDeleteRankingMatchAction(record.id);
      if (!result.ok) {
        setDeleteError(result.error);
        return;
      }
      onDeletedMatch(record.id, record.matchCode);
    });
  };

  const handleExportCsv = () => {
    const header = "Match ID,Date,Division,Player 1,Score 1,Player 2,Score 2\n";
    const body = filteredMatches
      .map(
        (m) =>
          `${m.matchCode},${m.date},${m.division},"${m.player1Name}",${m.player1Score},"${m.player2Name}",${m.player2Score}`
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

  return (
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
              placeholder="Search ID, date, player or division"
              aria-label="Search official match history"
              className="h-full w-full rounded-[6px] border border-muted-slate bg-light-surface pl-9.5 pr-3 font-label text-sm font-normal text-deep-ink placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
            />
          </label>
        </div>

        <p className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
          Current season matches • Outcome shown for Player 1
        </p>

        {deleteError && (
          <p
            role="alert"
            className="rounded-[6px] border border-destructive/30 bg-destructive/10 px-3 py-2 font-label text-sm font-normal text-destructive"
          >
            {deleteError}
          </p>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[880px] border-collapse text-left">
          <thead>
            <tr className="h-11 bg-gradient-to-t from-muted-slate to-soft-neutral">
              <th
                scope="col"
                className="px-4 font-label text-xs font-bold leading-4 text-deep-ink uppercase"
              >
                Match ID
              </th>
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
                  colSpan={8}
                  className="px-6 py-8 text-center font-label text-sm font-normal text-primary-navy"
                >
                  {matches.length === 0
                    ? "No official matches recorded in the current season yet."
                    : "No official matches match your filter."}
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
                    <td className="px-4 font-label text-xs font-bold text-primary-navy tabular-nums">
                      {row.matchCode}
                    </td>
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
                          disabled={isPending}
                          onClick={() => onEditMatch(row)}
                          className="cursor-pointer font-label text-sm font-normal text-deep-ink whitespace-nowrap hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:opacity-60"
                        >
                          Edit
                        </button>
                        <span
                          aria-hidden="true"
                          className="h-4 w-px bg-muted-slate"
                        />
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDeleteMatch(row)}
                          className="cursor-pointer font-label text-sm font-normal text-primary-navy whitespace-nowrap hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:opacity-60"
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
          {filteredMatches.length} of {matches.length} official matches shown.
        </p>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex min-h-10.5 cursor-pointer items-center justify-center rounded-[4px] border border-muted-slate bg-light-surface px-4 py-2 font-label text-xs font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy sm:w-[240px] sm:text-[13px]"
        >
          Export Match History (CSV)
        </button>
      </div>
    </section>
  );
}
