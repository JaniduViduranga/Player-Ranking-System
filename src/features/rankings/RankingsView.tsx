"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { getTopList } from "./sorting";
import type { Gender, PlayerRankingRow, SortKey } from "./types";

interface RankingsViewProps {
  rows: readonly PlayerRankingRow[];
  errorMessage?: string | null;
}

interface GenderTab {
  id: Gender;
  label: string;
}

interface SortOption {
  key: SortKey;
  label: string;
}

const GENDER_TABS: readonly GenderTab[] = [
  { id: "boys", label: "Boys' Squad" },
  { id: "girls", label: "Girls' Squad" },
];

const SORT_OPTIONS: readonly SortOption[] = [
  { key: "points", label: "Official Points (Default)" },
  { key: "matches", label: "Matches Played" },
  { key: "wins", label: "Total Wins (W)" },
  { key: "win_pct", label: "Win Percentage (Win%)" },
];

function formatScoreDiff(value: number): string {
  if (value > 0) return `+${value}`;
  return String(value);
}

function formatWinPct(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function RankingsView({ rows, errorMessage = null }: RankingsViewProps) {
  const [gender, setGender] = useState<Gender>("boys");
  const [sortKey, setSortKey] = useState<SortKey>("points");

  const visibleRows = useMemo(
    () => getTopList(rows, gender, sortKey),
    [rows, gender, sortKey]
  );

  return (
    <main className="w-full bg-light-surface text-deep-ink">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-7 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-1.5">
          <h1 className="font-display text-2xl font-normal leading-tight tracking-[0.03em] text-deep-ink uppercase sm:text-3xl">
            Official Squad Rankings
          </h1>
        </header>

        {/* Gender division tabs */}
        <div
          role="tablist"
          aria-label="Squad division"
          className="inline-flex w-full overflow-hidden rounded-[6px] sm:w-fit"
        >
          {GENDER_TABS.map((tab) => {
            const isSelected = gender === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls="rankings-tabpanel"
                onClick={() => setGender(tab.id)}
                className={cn(
                  "flex-1 cursor-pointer px-4 py-2.5 text-center font-label text-xs font-bold leading-5 tracking-[0.04em] uppercase whitespace-nowrap transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-inset sm:flex-initial sm:px-5 sm:text-[13px]",
                  isSelected
                    ? "bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                    : "bg-gradient-to-t from-muted-slate to-soft-neutral text-deep-ink hover:opacity-90"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Quick sort controls */}
        <section
          id="rankings-tabpanel"
          role="tabpanel"
          aria-labelledby={`tab-${gender}`}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <p className="font-label text-[11px] font-bold leading-4 text-deep-ink uppercase">
              Quick Sort
            </p>
            <div className="flex flex-wrap gap-2.5">
              {SORT_OPTIONS.map((option) => {
                const isActive = sortKey === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSortKey(option.key)}
                    className={cn(
                      "min-h-10 cursor-pointer rounded-[6px] border border-soft-neutral px-4 py-2 font-label text-xs font-bold leading-5 tracking-[0.04em] uppercase whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface sm:text-[13px]",
                      isActive
                        ? "bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                        : "bg-light-surface text-deep-ink hover:bg-soft-neutral/50"
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            {sortKey === "win_pct" && (
              <p className="font-label text-xs font-normal leading-4 text-primary-navy">
                Showing players with at least 3 matches.
              </p>
            )}
          </div>

          {/* Error state */}
          {errorMessage ? (
            <div
              role="alert"
              className="rounded-[6px] border border-destructive/30 bg-destructive/10 p-6 text-destructive"
            >
              <p className="font-label text-sm font-bold uppercase">
                Unable to load rankings
              </p>
              <p className="mt-1 font-label text-sm font-normal">
                {errorMessage}
              </p>
            </div>
          ) : visibleRows.length === 0 ? (
            /* Empty state */
            <div className="rounded-[6px] border border-soft-neutral bg-background p-8 text-center">
              <p className="font-label text-sm font-bold text-deep-ink uppercase">
                No ranking records found
              </p>
              <p className="mt-1 font-label text-sm font-normal text-primary-navy">
                {sortKey === "win_pct"
                  ? "No players in this squad have played at least 3 matches yet."
                  : "Rankings will appear here once match results are recorded."}
              </p>
            </div>
          ) : (
            /* Semantic ranking table */
            <div className="flex flex-col gap-1.5">
              <p className="font-label text-[11px] font-normal text-primary-navy sm:hidden">
                Swipe horizontally to view all stats
              </p>
              <div className="w-full overflow-x-auto rounded-[4px] border border-soft-neutral bg-background">
                <table className="w-full min-w-[660px] border-collapse text-left">
                <thead>
                  <tr className="h-11">
                    <SortableHeader
                      label="Rank"
                      align="center"
                      widthClass="w-[76px]"
                      isActive={false}
                    />
                    <SortableHeader
                      label="Player Name"
                      align="left"
                      widthClass="min-w-[200px]"
                      isActive={false}
                    />
                    <SortableHeader
                      label="MP"
                      align="center"
                      widthClass="w-[84px]"
                      sortKey="matches"
                      activeSortKey={sortKey}
                      onSort={setSortKey}
                    />
                    <SortableHeader
                      label="W"
                      align="center"
                      widthClass="w-[84px]"
                      sortKey="wins"
                      activeSortKey={sortKey}
                      onSort={setSortKey}
                    />
                    <SortableHeader
                      label="D"
                      align="center"
                      widthClass="w-[64px]"
                      isActive={false}
                    />
                    <SortableHeader
                      label="L"
                      align="center"
                      widthClass="w-[64px]"
                      isActive={false}
                    />
                    <SortableHeader
                      label="Win %"
                      align="center"
                      widthClass="w-[100px]"
                      sortKey="win_pct"
                      activeSortKey={sortKey}
                      onSort={setSortKey}
                    />
                    <SortableHeader
                      label="Score Diff"
                      align="center"
                      widthClass="w-[110px]"
                      isActive={false}
                    />
                    <SortableHeader
                      label="PTS"
                      align="center"
                      widthClass="w-[110px]"
                      sortKey="points"
                      activeSortKey={sortKey}
                      onSort={setSortKey}
                    />
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => (
                    <tr key={row.id} className="h-12">
                      <td className="border-b border-soft-neutral bg-background px-4 text-center font-label text-sm font-medium leading-5 text-deep-ink tabular-nums">
                        {row.rank}
                      </td>
                      <td className="border-b border-soft-neutral bg-background px-4 text-left font-label text-sm font-medium leading-5 text-deep-ink">
                        {row.name}
                      </td>
                      <td
                        className={cn(
                          "border-b border-soft-neutral px-4 text-center font-label text-sm font-medium leading-5 text-deep-ink tabular-nums",
                          sortKey === "matches"
                            ? "bg-soft-neutral"
                            : "bg-background"
                        )}
                      >
                        {row.matchesPlayed}
                      </td>
                      <td
                        className={cn(
                          "border-b border-soft-neutral px-4 text-center font-label text-sm font-medium leading-5 text-deep-ink tabular-nums",
                          sortKey === "wins"
                            ? "bg-soft-neutral"
                            : "bg-background"
                        )}
                      >
                        {row.wins}
                      </td>
                      <td className="border-b border-soft-neutral bg-background px-4 text-center font-label text-sm font-medium leading-5 text-deep-ink tabular-nums">
                        {row.draws}
                      </td>
                      <td className="border-b border-soft-neutral bg-background px-4 text-center font-label text-sm font-medium leading-5 text-deep-ink tabular-nums">
                        {row.losses}
                      </td>
                      <td
                        className={cn(
                          "border-b border-soft-neutral px-4 text-center font-label text-sm font-medium leading-5 text-deep-ink tabular-nums",
                          sortKey === "win_pct"
                            ? "bg-soft-neutral"
                            : "bg-background"
                        )}
                      >
                        {formatWinPct(row.winPct)}
                      </td>
                      <td className="border-b border-soft-neutral bg-background px-4 text-center font-label text-sm font-medium leading-5 text-deep-ink tabular-nums">
                        {formatScoreDiff(row.scoreDiff)}
                      </td>
                      <td
                        className={cn(
                          "border-b border-soft-neutral px-4 text-center font-label text-sm font-medium leading-5 text-deep-ink tabular-nums",
                          sortKey === "points"
                            ? "bg-soft-neutral"
                            : "bg-background"
                        )}
                      >
                        {row.points}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
              <p className="font-label text-xs font-normal text-primary-navy">
                Rank is based on official points, then score difference.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

interface SortableHeaderProps {
  label: string;
  align: "left" | "center";
  widthClass: string;
  sortKey?: SortKey;
  activeSortKey?: SortKey;
  isActive?: boolean;
  onSort?: (key: SortKey) => void;
}

function SortableHeader({
  label,
  align,
  widthClass,
  sortKey,
  activeSortKey,
  isActive,
  onSort,
}: SortableHeaderProps) {
  const highlighted =
    isActive ?? (sortKey !== undefined && activeSortKey === sortKey);
  const isSortable = sortKey !== undefined && onSort !== undefined;

  return (
    <th
      scope="col"
      aria-sort={highlighted ? "descending" : undefined}
      className={cn(
        "px-4 font-label text-xs font-bold leading-4 text-light-surface uppercase whitespace-nowrap",
        widthClass,
        align === "center" ? "text-center" : "text-left",
        highlighted
          ? "border-b-4 border-muted-slate bg-deep-ink"
          : "bg-gradient-to-b from-brand-blue to-deep-ink"
      )}
    >
      {isSortable ? (
        <button
          type="button"
          onClick={() => onSort(sortKey)}
          aria-label={`Sort by ${label}`}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-1 rounded-sm py-1 uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface"
        >
          <span>{label}</span>
          {!highlighted && (
            <ArrowUpDown className="size-3.5 shrink-0" aria-hidden="true" />
          )}
        </button>
      ) : (
        label
      )}
    </th>
  );
}
