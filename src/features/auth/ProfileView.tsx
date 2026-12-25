"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Play, Trash2, UserCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ProfileGender, UserRole } from "@/lib/auth/get-current-profile";
import { cn } from "@/lib/utils";
import { softDeleteMyMatchAction } from "./actions";

export interface ProfileFormData {
  studentId: string;
  name: string;
  gender: ProfileGender;
  batch: string;
  role: UserRole;
}

export interface MyScoreboardMatch {
  id: string;
  matchCode: string;
  createdAt: string;
  player1Name: string;
  player2Name: string;
  player1Total: number;
  player2Total: number;
  status: "in_progress" | "completed";
  winner: string | null;
  frames: Array<{ frameNo: number; p1: number; p2: number }>;
}

interface ProfileViewProps {
  userId: string;
  email: string;
  initialProfile: ProfileFormData | null;
  initialMatches: MyScoreboardMatch[];
}

function getProfileErrorMessage(message: string, code?: string): string {
  const lower = message.toLowerCase();
  if (
    code === "23505" ||
    lower.includes("student_id") ||
    lower.includes("duplicate key") ||
    lower.includes("unique")
  ) {
    return "This Student ID is already registered to another account. Please check your ID or contact a team official.";
  }
  return message;
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  return date.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function ProfileView({
  userId,
  email,
  initialProfile,
  initialMatches,
}: ProfileViewProps) {
  const router = useRouter();
  const [isCompleted, setIsCompleted] = useState(Boolean(initialProfile));
  const [studentId, setStudentId] = useState(initialProfile?.studentId ?? "");
  const [studentIdInput, setStudentIdInput] = useState(
    initialProfile?.studentId ?? ""
  );
  const [nameInput, setNameInput] = useState(initialProfile?.name ?? "");
  const [genderInput, setGenderInput] = useState<ProfileGender>(
    initialProfile?.gender ?? "boy"
  );
  const [batchInput, setBatchInput] = useState(initialProfile?.batch ?? "");
  const [role] = useState<UserRole>(initialProfile?.role ?? "user");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [matches, setMatches] = useState<MyScoreboardMatch[]>(initialMatches);
  const [isDeleting, startDeleteTransition] = useTransition();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedId = (isCompleted ? studentId : studentIdInput)
      .trim()
      .toUpperCase();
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

    setIsSaving(true);
    setError(null);
    setStatusMessage(null);

    try {
      const supabase = createClient();

      if (!isCompleted) {
        const { data, error: insertError } = await supabase
          .from("profiles")
          .insert({
            id: userId,
            student_id: trimmedId,
            full_name: trimmedName,
            gender: genderInput,
            batch: trimmedBatch,
            role: "user",
          })
          .select("student_id, full_name, gender, batch")
          .single();

        if (insertError) {
          setError(
            getProfileErrorMessage(insertError.message, insertError.code)
          );
          return;
        }

        setStudentId(data.student_id);
        setStudentIdInput(data.student_id);
        setNameInput(data.full_name);
        setGenderInput(data.gender === "girl" ? "girl" : "boy");
        setBatchInput(data.batch);
        setIsCompleted(true);
        setStatusMessage(
          "Registration completed. Your Student ID is now locked."
        );
        router.refresh();
      } else {
        const { error: updateError } = await supabase
          .from("profiles")
          .update({
            full_name: trimmedName,
            gender: genderInput,
            batch: trimmedBatch,
          })
          .eq("id", userId);

        if (updateError) {
          setError(
            getProfileErrorMessage(updateError.message, updateError.code)
          );
          return;
        }

        setStatusMessage("Profile details updated.");
        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save your profile. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteMatch = (match: MyScoreboardMatch) => {
    if (
      !window.confirm(
        `Delete saved match ${match.matchCode} (${match.player1Name} vs ${match.player2Name})?`
      )
    ) {
      return;
    }

    setError(null);
    startDeleteTransition(async () => {
      const res = await softDeleteMyMatchAction(match.id);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setMatches((prev) => prev.filter((m) => m.id !== match.id));
      setStatusMessage(`Deleted ${match.matchCode} from your matches.`);
    });
  };

  return (
    <main className="w-full bg-light-surface text-deep-ink">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-1">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-deep-ink sm:text-3xl">
            {isCompleted ? "Student Profile" : "Complete Your Profile"}
          </h1>
          <p className="font-label text-sm font-normal text-primary-navy">
            {isCompleted
              ? "Manage your university carrom profile and view your saved scoreboard matches."
              : "Complete your student details to finish registration before using logged-in features."}
          </p>
        </header>

        {statusMessage && (
          <p
            role="status"
            className="rounded-lg border border-primary-navy/20 bg-soft-neutral/50 px-4 py-2.5 font-label text-sm font-normal text-deep-ink"
          >
            {statusMessage}
          </p>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_0.95fr]">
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
                    Signed in as {email}
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1.5 font-label text-xs font-medium text-deep-ink">
                  <span>University Student ID</span>
                  {isCompleted && (
                    <Lock
                      className="size-3.5 text-primary-navy"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <input
                  type="text"
                  value={isCompleted ? studentId : studentIdInput}
                  onChange={(e) => setStudentIdInput(e.target.value)}
                  disabled={isCompleted || isSaving}
                  readOnly={isCompleted}
                  placeholder="e.g. 21APC5012"
                  maxLength={20}
                  className={cn(
                    "min-h-10.5 rounded-lg border border-soft-neutral px-3 py-2 font-label text-sm font-medium uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy",
                    isCompleted
                      ? "cursor-not-allowed bg-soft-neutral/50 text-primary-navy"
                      : "bg-light-surface text-deep-ink placeholder:normal-case placeholder:text-primary-navy/60"
                  )}
                />
                <span className="font-label text-xs font-normal text-primary-navy">
                  {isCompleted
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
                  disabled={isSaving}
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
                        { id: "boy" as const, label: "Boys" },
                        { id: "girl" as const, label: "Girls" },
                      ] as const
                    ).map((opt) => {
                      const isSelected = genderInput === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={isSaving}
                          aria-pressed={isSelected}
                          onClick={() => setGenderInput(opt.id)}
                          className={cn(
                            "min-h-10.5 cursor-pointer rounded-lg border px-3 py-2 font-label text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:cursor-not-allowed disabled:opacity-60",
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
                    disabled={isSaving}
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
                disabled={isSaving}
                className="mt-1 inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-gradient-to-b from-brand-blue to-deep-ink px-5 py-2.5 font-label text-sm font-medium text-light-surface transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving
                  ? "Saving..."
                  : isCompleted
                    ? "Save Changes"
                    : "Complete Registration"}
              </button>
            </form>
          </section>

          <aside className="flex flex-col gap-5">
            <section className="flex flex-col gap-3 rounded-xl border border-soft-neutral bg-background p-6 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold tracking-tight text-deep-ink">
                  My Matches
                </h2>
                {isCompleted && (
                  <Link
                    href="/scoreboard/detailed"
                    className="font-label text-xs font-medium text-primary-navy hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                  >
                    Open Detailed Scoreboard
                  </Link>
                )}
              </div>

              <p className="font-label text-xs font-normal text-primary-navy">
                Only you can view, resume, or delete your saved Detailed
                Scoreboard matches (never affects team rankings).
              </p>

              {matches.length === 0 ? (
                <div className="rounded-lg border border-soft-neutral bg-light-surface p-5 text-center">
                  <p className="font-label text-sm font-medium text-deep-ink">
                    No saved matches yet
                  </p>
                  <p className="mt-1 font-label text-xs font-normal text-primary-navy">
                    Matches you start in Detailed ICF Scoreboard will appear
                    here.
                  </p>
                </div>
              ) : (
                <ul className="flex flex-col gap-3">
                  {matches.map((match) => (
                    <li
                      key={match.id}
                      className="flex flex-col gap-2.5 rounded-lg border border-soft-neutral bg-light-surface px-4 py-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-label text-xs font-bold text-primary-navy tabular-nums">
                              {match.matchCode}
                            </span>
                            <span className="font-label text-xs font-normal text-primary-navy/80">
                              {formatShortDate(match.createdAt)}
                            </span>
                            <span
                              className={cn(
                                "inline-flex rounded-full px-2 py-0.5 font-label text-[10px] font-bold uppercase",
                                match.status === "completed"
                                  ? "bg-gradient-to-b from-brand-blue to-deep-ink text-light-surface"
                                  : "border border-primary-navy/30 bg-background text-primary-navy"
                              )}
                            >
                              {match.status === "completed"
                                ? "Completed"
                                : "In Progress"}
                            </span>
                          </div>

                          <p className="mt-1 font-label text-sm font-semibold text-deep-ink">
                            {match.player1Name} ({match.player1Total}) vs{" "}
                            {match.player2Name} ({match.player2Total})
                          </p>

                          <p className="font-label text-xs font-normal text-primary-navy">
                            {match.frames.length} board
                            {match.frames.length === 1 ? "" : "s"}
                            {match.frames.length > 0 &&
                              ` (${match.frames
                                .map((f) => `B${f.frameNo}: ${f.p1}-${f.p2}`)
                                .join(", ")})`}
                          </p>

                          {match.status === "completed" && match.winner && (
                            <p className="mt-0.5 font-label text-xs font-semibold text-deep-ink">
                              Winner: {match.winner}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={isDeleting}
                          aria-label={`Delete match ${match.matchCode}`}
                          onClick={() => handleDeleteMatch(match)}
                          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-soft-neutral bg-background text-primary-navy transition-colors hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy disabled:opacity-50"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>

                      {match.status === "in_progress" && (
                        <Link
                          href={`/scoreboard/detailed?matchId=${match.id}`}
                          className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-md bg-gradient-to-b from-brand-blue to-deep-ink px-3 py-1.5 font-label text-xs font-bold tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                        >
                          <Play className="size-3" aria-hidden="true" />
                          <span>Resume Match</span>
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {role === "admin" && (
              <section className="flex items-center justify-between gap-3 rounded-xl border border-soft-neutral bg-background px-5 py-4 shadow-xs">
                <div>
                  <p className="font-label text-sm font-medium text-deep-ink">
                    Admin Portal
                  </p>
                  <p className="font-label text-xs font-normal text-primary-navy">
                    Manage squad players, ranking matches, and notices.
                  </p>
                </div>
                <Link
                  href="/admin"
                  className="rounded-lg border border-soft-neutral bg-light-surface px-3.5 py-2 font-label text-xs font-medium text-deep-ink whitespace-nowrap transition-colors hover:bg-soft-neutral/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy"
                >
                  Open Admin
                </Link>
              </section>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
