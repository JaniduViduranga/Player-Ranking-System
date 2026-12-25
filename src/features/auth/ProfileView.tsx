"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Trash2, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type StudentGender = "boys" | "girls";

interface StudentProfile {
  studentId: string;
  name: string;
  gender: StudentGender;
  batch: string;
  email: string;
  isCompleted: boolean;
}

interface SavedScoreboardMatch {
  id: string;
  date: string;
  playerA: string;
  playerB: string;
  totalA: number;
  totalB: number;
  winner: string;
}

const INITIAL_PROFILE: StudentProfile = {
  studentId: "21APC5012",
  name: "Kavindu Perera",
  gender: "boys",
  batch: "2021/2022",
  email: "kavindu.perera@std.sab.ac.lk",
  isCompleted: true,
};

const INITIAL_SAVED_MATCHES: readonly SavedScoreboardMatch[] = [
  {
    id: "SB-0004",
    date: "2026-11-28",
    playerA: "Kavindu Perera",
    playerB: "Dinuka Jayasinghe",
    totalA: 25,
    totalB: 16,
    winner: "Kavindu Perera",
  },
  {
    id: "SB-0003",
    date: "2026-11-21",
    playerA: "Malith Fernando",
    playerB: "Chamod Wijesinha",
    totalA: 21,
    totalB: 25,
    winner: "Chamod Wijesinha",
  },
];

export function ProfileView() {
  const [profile, setProfile] = useState<StudentProfile>(INITIAL_PROFILE);
  const [studentIdInput, setStudentIdInput] = useState(
    INITIAL_PROFILE.studentId
  );
  const [nameInput, setNameInput] = useState(INITIAL_PROFILE.name);
  const [genderInput, setGenderInput] = useState<StudentGender>(
    INITIAL_PROFILE.gender
  );
  const [batchInput, setBatchInput] = useState(INITIAL_PROFILE.batch);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [savedMatches, setSavedMatches] = useState<SavedScoreboardMatch[]>(
    () => [...INITIAL_SAVED_MATCHES]
  );

  const handleToggleRegistrationMode = () => {
    if (profile.isCompleted) {
      setProfile((prev) => ({ ...prev, isCompleted: false, studentId: "" }));
      setStudentIdInput("");
      setNameInput("");
      setBatchInput("");
      setError(null);
      setStatusMessage(
        "Previewing first-time registration (Step 2 after Google sign-in)."
      );
    } else {
      setProfile(INITIAL_PROFILE);
      setStudentIdInput(INITIAL_PROFILE.studentId);
      setNameInput(INITIAL_PROFILE.name);
      setGenderInput(INITIAL_PROFILE.gender);
      setBatchInput(INITIAL_PROFILE.batch);
      setError(null);
      setStatusMessage("Switched back to completed profile view.");
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedId = (
      profile.isCompleted ? profile.studentId : studentIdInput
    ).trim();
    const trimmedName = nameInput.trim();
    const trimmedBatch = batchInput.trim();

    if (!trimmedId) {
      setError("University Student ID is required.");
      return;
    }
    if (!trimmedName) {
      setError("Full Name is required.");
      return;
    }
    if (!trimmedBatch) {
      setError("Batch is required (e.g. 2021/2022).");
      return;
    }

    setError(null);
    setProfile((prev) => ({
      ...prev,
      studentId: trimmedId.toUpperCase(),
      name: trimmedName,
      gender: genderInput,
      batch: trimmedBatch,
      isCompleted: true,
    }));
    setStudentIdInput(trimmedId.toUpperCase());
    setStatusMessage(
      profile.isCompleted
        ? "Profile details updated (preview mode)."
        : "Registration completed. Your Student ID is now locked."
    );
  };

  const handleDeleteSavedMatch = (match: SavedScoreboardMatch) => {
    if (
      !window.confirm(
        `Delete saved scoreboard match ${match.id} (${match.playerA} vs ${match.playerB})?`
      )
    ) {
      return;
    }
    setSavedMatches((prev) => prev.filter((m) => m.id !== match.id));
    setStatusMessage(`Deleted ${match.id} from your judged match history.`);
  };

  return (
    <main className="w-full bg-light-surface text-deep-ink">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-deep-ink sm:text-3xl">
              {profile.isCompleted
                ? "Student Profile"
                : "Complete Your Profile"}
            </h1>
            <p className="font-label text-sm font-normal text-primary-navy">
              {profile.isCompleted
                ? "Manage your university carrom profile and view your saved scoreboard matches."
                : "One more step after Google sign-in before accessing Detailed Scoreboard."}
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleRegistrationMode}
            className="w-full cursor-pointer rounded-lg border border-soft-neutral bg-background px-3.5 py-2 font-label text-xs font-medium text-primary-navy shadow-xs transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy sm:w-auto"
          >
            {profile.isCompleted
              ? "Preview First-Time Setup"
              : "Preview Existing Profile"}
          </button>
        </header>

        <p className="rounded-lg border border-soft-neutral bg-background px-4 py-2.5 font-label text-xs font-normal text-primary-navy shadow-xs">
          Preview mode — Google Auth and Supabase profile persistence (`profiles`
          table + RLS) will be wired when authentication is connected.
        </p>

        {statusMessage && (
          <p
            role="status"
            className="rounded-lg border border-primary-navy/20 bg-soft-neutral/50 px-4 py-2.5 font-label text-sm font-normal text-deep-ink"
          >
            {statusMessage}
          </p>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Profile Form (FR-1.3, FR-1.4, FR-1.5) */}
          <section
            aria-labelledby="profile-form-heading"
            className="rounded-xl border border-soft-neutral bg-background p-6 shadow-xs"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-9 items-center justify-center rounded-lg bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface">
                  <UserCheck className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="profile-form-heading"
                    className="font-display text-lg font-semibold tracking-tight text-deep-ink"
                  >
                    Student Details
                  </h2>
                  <p className="font-label text-xs font-normal text-primary-navy">
                    Signed in as {profile.email}
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1.5 font-label text-xs font-medium text-deep-ink">
                  <span>University Student ID</span>
                  {profile.isCompleted && (
                    <Lock
                      className="size-3.5 text-primary-navy"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <input
                  type="text"
                  value={profile.isCompleted ? profile.studentId : studentIdInput}
                  onChange={(e) => setStudentIdInput(e.target.value)}
                  disabled={profile.isCompleted}
                  readOnly={profile.isCompleted}
                  placeholder="e.g. 21APC5012"
                  maxLength={20}
                  className={cn(
                    "min-h-10.5 rounded-lg border border-soft-neutral px-3 py-2 font-label text-sm font-medium uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy",
                    profile.isCompleted
                      ? "cursor-not-allowed bg-soft-neutral/50 text-primary-navy"
                      : "bg-light-surface text-deep-ink placeholder:normal-case placeholder:text-primary-navy/60"
                  )}
                />
                <span className="font-label text-xs font-normal text-primary-navy">
                  {profile.isCompleted
                    ? "Student ID is unique and cannot be edited after registration."
                    : "Enter carefully — your Student ID cannot be changed once saved."}
                </span>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-xs font-medium text-deep-ink">
                  Full Name
                </span>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Enter your full name"
                  maxLength={80}
                  className="min-h-10.5 rounded-lg border border-soft-neutral bg-light-surface px-3 py-2 font-label text-sm font-normal text-deep-ink placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-xs font-medium text-deep-ink">
                    Gender / Squad
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "boys" as const, label: "Boys" },
                        { id: "girls" as const, label: "Girls" },
                      ] as const
                    ).map((opt) => {
                      const isSelected = genderInput === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setGenderInput(opt.id)}
                          className={cn(
                            "min-h-10.5 cursor-pointer rounded-lg border px-3 py-2 font-label text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy",
                            isSelected
                              ? "border-transparent bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                              : "border-soft-neutral bg-light-surface text-deep-ink hover:bg-soft-neutral/40"
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-xs font-medium text-deep-ink">
                    Batch
                  </span>
                  <input
                    type="text"
                    value={batchInput}
                    onChange={(e) => setBatchInput(e.target.value)}
                    placeholder="e.g. 2021/2022"
                    maxLength={20}
                    className="min-h-10.5 rounded-lg border border-soft-neutral bg-light-surface px-3 py-2 font-label text-sm font-normal text-deep-ink placeholder:text-primary-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                  />
                </label>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 font-label text-sm font-normal text-destructive"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-1 inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-gradient-to-b from-brand-blue to-deep-ink px-5 py-2.5 font-label text-sm font-medium text-light-surface transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {profile.isCompleted ? "Save Changes" : "Complete Registration"}
              </button>
            </form>
          </section>

          {/* Saved Detailed Scoreboard Matches & Quick Links */}
          <aside className="flex flex-col gap-5">
            <section className="flex flex-col gap-3 rounded-xl border border-soft-neutral bg-background p-6 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold tracking-tight text-deep-ink">
                  My Judged Matches
                </h2>
                <Link
                  href="/scoreboard/detailed"
                  className="font-label text-xs font-medium text-primary-navy hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                >
                  Open Detailed Scoreboard
                </Link>
              </div>

              <p className="font-label text-xs font-normal text-primary-navy">
                Only you can view or delete your saved Detailed Scoreboard
                matches (never affects team rankings).
              </p>

              {savedMatches.length === 0 ? (
                <div className="rounded-lg border border-soft-neutral bg-light-surface p-5 text-center">
                  <p className="font-label text-sm font-medium text-deep-ink">
                    No saved matches yet
                  </p>
                  <p className="mt-1 font-label text-xs font-normal text-primary-navy">
                    Matches you judge in Detailed ICF Scoreboard will appear
                    here.
                  </p>
                </div>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {savedMatches.map((match) => (
                    <li
                      key={match.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-soft-neutral bg-light-surface px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-label text-xs font-semibold text-primary-navy tabular-nums">
                            {match.id}
                          </span>
                          <span className="font-label text-xs font-normal text-primary-navy/80">
                            {match.date}
                          </span>
                        </div>
                        <p className="truncate font-label text-sm font-medium text-deep-ink">
                          {match.playerA} ({match.totalA}) vs {match.playerB} (
                          {match.totalB})
                        </p>
                        <p className="font-label text-xs font-normal text-primary-navy">
                          Winner: {match.winner}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={`Delete match ${match.id}`}
                        onClick={() => handleDeleteSavedMatch(match)}
                        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-soft-neutral bg-background text-primary-navy transition-colors hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="flex items-center justify-between gap-3 rounded-xl border border-soft-neutral bg-background px-5 py-4 shadow-xs">
              <div>
                <p className="font-label text-sm font-medium text-deep-ink">
                  Team Official?
                </p>
                <p className="font-label text-xs font-normal text-primary-navy">
                  Access player &amp; match management.
                </p>
              </div>
              <Link
                href="/login"
                className="rounded-lg border border-soft-neutral bg-light-surface px-3.5 py-2 font-label text-xs font-medium text-deep-ink whitespace-nowrap transition-colors hover:bg-soft-neutral/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
              >
                Admin Login
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
