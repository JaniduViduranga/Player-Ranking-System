"use client";

import { useState } from "react";
import { MatchDayNoticeEditor } from "./components/MatchDayNoticeEditor";
import { MatchHistoryTable } from "./components/MatchHistoryTable";
import { PlayerRosterManager } from "./components/PlayerRosterManager";
import { RankingMatchForm } from "./components/RankingMatchForm";
import { SeasonManager } from "./components/SeasonManager";
import type {
  MatchDayNotice,
  OfficialMatchRecord,
  RosterPlayer,
} from "./types";

interface AdminDashboardViewProps {
  initialPlayers: RosterPlayer[];
  initialMatches: OfficialMatchRecord[];
  initialSeasonName: string;
  initialNotice: MatchDayNotice;
}

export function AdminDashboardView({
  initialPlayers,
  initialMatches,
  initialSeasonName,
  initialNotice,
}: AdminDashboardViewProps) {
  const [roster, setRoster] = useState<RosterPlayer[]>(initialPlayers);
  const [matches, setMatches] = useState<OfficialMatchRecord[]>(initialMatches);
  const [seasonName, setSeasonName] = useState(initialSeasonName);
  const [editingMatch, setEditingMatch] = useState<OfficialMatchRecord | null>(
    null
  );
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const boysCount = roster.filter((p) => p.gender === "boy").length;
  const girlsCount = roster.filter((p) => p.gender === "girl").length;

  const handleMatchSaved = (record: OfficialMatchRecord, isEdit: boolean) => {
    if (isEdit) {
      setMatches((prev) =>
        prev.map((m) => (m.id === record.id ? record : m))
      );
      setStatusFeedback(`Updated match ${record.matchCode}.`);
      setEditingMatch(null);
    } else {
      setMatches((prev) => [record, ...prev]);
      setStatusFeedback(`Recorded match ${record.matchCode}.`);
    }
  };

  const handleEditMatch = (record: OfficialMatchRecord) => {
    setEditingMatch(record);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeletedMatch = (matchId: string, matchCode: string) => {
    setMatches((prev) => prev.filter((m) => m.id !== matchId));
    if (editingMatch?.id === matchId) {
      setEditingMatch(null);
    }
    setStatusFeedback(`Deleted match ${matchCode}.`);
  };

  const handleSeasonStarted = (newSeasonName: string) => {
    setSeasonName(newSeasonName);
    setMatches([]);
    setEditingMatch(null);
    setStatusFeedback(
      `Archived previous season and started "${newSeasonName}".`
    );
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
                  {seasonName}
                </p>
              </article>
            ))}
          </div>
        </section>

        {statusFeedback && (
          <p
            role="status"
            className="rounded-[6px] border border-primary-navy/20 bg-soft-neutral/60 px-4 py-2.5 font-label text-sm font-normal text-deep-ink"
          >
            {statusFeedback}
          </p>
        )}

        <RankingMatchForm
          key={editingMatch?.id ?? "new"}
          players={roster}
          editingMatch={editingMatch}
          onSaved={handleMatchSaved}
          onCancelEdit={() => setEditingMatch(null)}
        />

        <MatchHistoryTable
          matches={matches}
          onEditMatch={handleEditMatch}
          onDeletedMatch={handleDeletedMatch}
        />

        {/* Player Roster Manager + Home Page Match-Day Notice Editor */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <PlayerRosterManager
            players={roster}
            onPlayersChange={setRoster}
            onStatusFeedback={setStatusFeedback}
          />

          <MatchDayNoticeEditor
            initialNotice={initialNotice}
            onStatusFeedback={setStatusFeedback}
          />
        </section>

        <SeasonManager
          currentSeasonName={seasonName}
          onSeasonStarted={handleSeasonStarted}
        />
      </div>
    </main>
  );
}
