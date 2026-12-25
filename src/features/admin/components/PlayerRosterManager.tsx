"use client";

import { useState, useTransition } from "react";
import { Pencil, Search, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  addPlayerAction,
  lookupProfileByStudentIdAction,
  setPlayerActiveAction,
  updatePlayerProfileAction,
} from "../actions/player-actions";
import type {
  Division,
  GenderCode,
  RegisteredProfileMatch,
  RosterPlayer,
} from "../types";

interface PlayerRosterManagerProps {
  players: RosterPlayer[];
  onPlayersChange: (nextPlayers: RosterPlayer[]) => void;
  onStatusFeedback?: (message: string) => void;
}

export function PlayerRosterManager({
  players,
  onPlayersChange,
  onStatusFeedback,
}: PlayerRosterManagerProps) {
  const [rosterDivision, setRosterDivision] = useState<Division>("boys");
  const [isPending, startTransition] = useTransition();

  // Student ID lookup & add player state
  const [studentIdQuery, setStudentIdQuery] = useState("");
  const [lookupResult, setLookupResult] =
    useState<RegisteredProfileMatch | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Inline profile edit state
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [editStudentId, setEditStudentId] = useState("");
  const [editFullName, setEditFullName] = useState("");
  const [editGender, setEditGender] = useState<GenderCode>("boy");
  const [editBatch, setEditBatch] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [rosterError, setRosterError] = useState<string | null>(null);

  const targetGender: GenderCode = rosterDivision === "boys" ? "boy" : "girl";
  const rosterDivisionPlayers = players.filter(
    (p) => p.gender === targetGender
  );

  const handleTogglePlayerActive = (player: RosterPlayer) => {
    const nextActive = !player.isActive;
    setRosterError(null);
    startTransition(async () => {
      const result = await setPlayerActiveAction(player.id, nextActive);
      if (!result.ok) {
        setRosterError(result.error);
        return;
      }
      onPlayersChange(
        players.map((p) =>
          p.id === player.id ? { ...p, isActive: nextActive } : p
        )
      );
      onStatusFeedback?.(
        `${player.fullName} marked as ${nextActive ? "Active" : "Inactive"}.`
      );
    });
  };

  const handleStartEdit = (player: RosterPlayer) => {
    if (editingPlayerId === player.id) {
      setEditingPlayerId(null);
      setEditError(null);
      return;
    }
    setEditingPlayerId(player.id);
    setEditStudentId(player.studentId);
    setEditFullName(player.fullName);
    setEditGender(player.gender);
    setEditBatch(player.batch);
    setEditError(null);
  };

  const handleSaveEdit = (player: RosterPlayer) => {
    setEditError(null);
    const trimmedStudentId = editStudentId.trim().toUpperCase();
    const trimmedFullName = editFullName.trim();
    const trimmedBatch = editBatch.trim();

    if (!trimmedStudentId || !trimmedFullName || !trimmedBatch) {
      setEditError("Student ID, Full Name, and Batch are all required.");
      return;
    }

    startTransition(async () => {
      const result = await updatePlayerProfileAction({
        profileId: player.profileId,
        studentId: trimmedStudentId,
        fullName: trimmedFullName,
        gender: editGender,
        batch: trimmedBatch,
      });

      if (!result.ok) {
        setEditError(result.error);
        return;
      }

      onPlayersChange(
        players.map((p) =>
          p.id === player.id
            ? {
                ...p,
                studentId: trimmedStudentId,
                fullName: trimmedFullName,
                gender: editGender,
                batch: trimmedBatch,
              }
            : p
        )
      );
      setEditingPlayerId(null);
      onStatusFeedback?.(`Updated profile details for ${trimmedFullName}.`);
    });
  };

  const handleSearchStudentId = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLookupError(null);
    setLookupResult(null);

    startTransition(async () => {
      const result = await lookupProfileByStudentIdAction(studentIdQuery);
      if (!result.ok) {
        setLookupError(result.error);
        return;
      }
      setLookupResult(result.data);
    });
  };

  const handleAddFoundPlayer = () => {
    if (!lookupResult || lookupResult.alreadyPlayer) return;
    setLookupError(null);

    startTransition(async () => {
      const result = await addPlayerAction(lookupResult.id);
      if (!result.ok) {
        setLookupError(result.error);
        return;
      }
      onPlayersChange([...players, result.data]);
      setRosterDivision(result.data.gender === "girl" ? "girls" : "boys");
      setStudentIdQuery("");
      setLookupResult(null);
      onStatusFeedback?.(
        `Added ${result.data.fullName} (${result.data.studentId}) to the active squad.`
      );
    });
  };

  return (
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

      {rosterError && (
        <p
          role="alert"
          className="rounded-[6px] border border-destructive/30 bg-destructive/10 px-3 py-2 font-label text-xs font-normal text-destructive"
        >
          {rosterError}
        </p>
      )}

      <div className="flex flex-col">
        {rosterDivisionPlayers.length === 0 ? (
          <p className="py-4 font-label text-sm font-normal text-primary-navy">
            No players in this division yet. Search by Student ID below to add
            a registered student.
          </p>
        ) : (
          rosterDivisionPlayers.map((player) => {
            const isEditing = editingPlayerId === player.id;
            return (
              <div
                key={player.id}
                className="flex flex-col gap-3 border-b border-soft-neutral py-3.5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="font-label text-base font-normal leading-6 text-deep-ink">
                      {player.fullName}
                    </p>
                    <p className="font-label text-xs font-normal leading-5 text-primary-navy">
                      {player.studentId} • {player.batch}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={player.isActive}
                      aria-label={`Toggle ${player.fullName} active status`}
                      disabled={isPending}
                      onClick={() => handleTogglePlayerActive(player)}
                      className="inline-flex cursor-pointer items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:cursor-not-allowed disabled:opacity-60"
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
                      aria-label={`Edit ${player.fullName}`}
                      aria-expanded={isEditing}
                      onClick={() => handleStartEdit(player)}
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[4px] border border-soft-neutral text-deep-ink transition-colors hover:bg-soft-neutral/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {isEditing && (
                  <div className="flex flex-col gap-3 rounded-[6px] border border-soft-neutral bg-background p-4">
                    <p className="font-label text-xs font-bold tracking-[0.04em] text-deep-ink uppercase">
                      Edit Registered Profile (Admin)
                    </p>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] font-bold text-deep-ink uppercase">
                          Student ID
                        </span>
                        <input
                          type="text"
                          value={editStudentId}
                          onChange={(e) => setEditStudentId(e.target.value)}
                          disabled={isPending}
                          className="min-h-10 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2 font-label text-sm text-deep-ink uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] font-bold text-deep-ink uppercase">
                          Full Name
                        </span>
                        <input
                          type="text"
                          value={editFullName}
                          onChange={(e) => setEditFullName(e.target.value)}
                          disabled={isPending}
                          className="min-h-10 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2 font-label text-sm text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] font-bold text-deep-ink uppercase">
                          Gender
                        </span>
                        <select
                          value={editGender}
                          onChange={(e) =>
                            setEditGender(
                              e.target.value === "girl" ? "girl" : "boy"
                            )
                          }
                          disabled={isPending}
                          className="min-h-10 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2 font-label text-sm text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                        >
                          <option value="boy">Boy</option>
                          <option value="girl">Girl</option>
                        </select>
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] font-bold text-deep-ink uppercase">
                          Batch
                        </span>
                        <input
                          type="text"
                          value={editBatch}
                          onChange={(e) => setEditBatch(e.target.value)}
                          disabled={isPending}
                          className="min-h-10 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-2 font-label text-sm text-deep-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                        />
                      </label>
                    </div>

                    {editError && (
                      <p
                        role="alert"
                        className="font-label text-xs font-normal text-destructive"
                      >
                        {editError}
                      </p>
                    )}

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => {
                          setEditingPlayerId(null);
                          setEditError(null);
                        }}
                        className="cursor-pointer rounded-[4px] border border-muted-slate bg-light-surface px-3.5 py-2 font-label text-xs font-bold text-deep-ink uppercase hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleSaveEdit(player)}
                        className="cursor-pointer rounded-[4px] bg-gradient-to-b from-brand-blue to-deep-ink px-4 py-2 font-label text-xs font-bold text-light-surface uppercase hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:opacity-60"
                      >
                        {isPending ? "Saving..." : "Save Profile"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add Player via Student ID Lookup */}
      <form
        onSubmit={handleSearchStudentId}
        className="flex flex-col gap-3 border-t border-soft-neutral pt-4"
      >
        <h3 className="font-display text-xl font-normal leading-7 tracking-[0.03em] text-deep-ink uppercase">
          + Add Player by Student ID
        </h3>
        <p className="font-label text-xs font-normal text-primary-navy">
          Look up a registered student by their Student ID. Students must sign
          in with Google and complete their profile first.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex flex-1 flex-col gap-2">
            <span className="font-label text-xs font-bold leading-4 text-deep-ink uppercase">
              Student ID
            </span>
            <input
              type="text"
              value={studentIdQuery}
              onChange={(e) => setStudentIdQuery(e.target.value)}
              disabled={isPending}
              placeholder="e.g. 21APC5012"
              className="min-h-12 rounded-[6px] border border-muted-slate bg-light-surface px-3 py-3 font-label text-sm font-normal text-deep-ink uppercase placeholder:normal-case placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
            />
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[4px] bg-gradient-to-b from-brand-blue to-deep-ink px-4 py-3 font-label text-sm font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <Search className="size-4" aria-hidden="true" />
            <span>{isPending ? "Searching..." : "Search"}</span>
          </button>
        </div>

        {lookupError && (
          <p
            role="alert"
            className="font-label text-xs font-normal text-destructive"
          >
            {lookupError}
          </p>
        )}

        {lookupResult && (
          <div className="flex flex-col justify-between gap-3 rounded-[6px] border border-soft-neutral bg-background p-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-label text-sm font-semibold text-deep-ink">
                {lookupResult.fullName}
              </p>
              <p className="font-label text-xs font-normal text-primary-navy">
                {lookupResult.studentId} •{" "}
                {lookupResult.gender === "girl" ? "Girl" : "Boy"} • Batch{" "}
                {lookupResult.batch}
              </p>
            </div>

            {lookupResult.alreadyPlayer ? (
              <span className="inline-flex rounded-full border border-soft-neutral bg-soft-neutral/60 px-3 py-1.5 font-label text-xs font-semibold text-deep-ink">
                Already in Squad
              </span>
            ) : (
              <button
                type="button"
                disabled={isPending}
                onClick={handleAddFoundPlayer}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[4px] bg-gradient-to-b from-brand-blue to-deep-ink px-4 py-2 font-label text-xs font-bold tracking-[0.04em] text-light-surface uppercase hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:opacity-60"
              >
                <UserPlus className="size-3.5" aria-hidden="true" />
                <span>Add to Squad</span>
              </button>
            )}
          </div>
        )}
      </form>
    </article>
  );
}
