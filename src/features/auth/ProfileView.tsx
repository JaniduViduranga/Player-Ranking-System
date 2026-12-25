"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, UserCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ProfileGender, UserRole } from "@/lib/auth/get-current-profile";
import { cn } from "@/lib/utils";

export interface ProfileFormData {
  studentId: string;
  name: string;
  gender: ProfileGender;
  batch: string;
  role: UserRole;
}

interface ProfileViewProps {
  userId: string;
  email: string;
  initialProfile: ProfileFormData | null;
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

export function ProfileView({
  userId,
  email,
  initialProfile,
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
          setError(getProfileErrorMessage(insertError.message, insertError.code));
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
          setError(getProfileErrorMessage(updateError.message, updateError.code));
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

  return (
    <main className="w-full bg-light-surface text-deep-ink">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-1">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-deep-ink sm:text-3xl">
            {isCompleted ? "Student Profile" : "Complete Your Profile"}
          </h1>
          <p className="font-label text-sm font-normal text-primary-navy">
            {isCompleted
              ? "Manage your university carrom profile and access your Detailed Scoreboard."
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

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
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
                  My Judged Matches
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
                Only you can view or delete your saved Detailed Scoreboard
                matches (never affects team rankings).
              </p>

              <div className="rounded-lg border border-soft-neutral bg-light-surface p-5 text-center">
                <p className="font-label text-sm font-medium text-deep-ink">
                  No saved matches yet
                </p>
                <p className="mt-1 font-label text-xs font-normal text-primary-navy">
                  Matches you save in Detailed ICF Scoreboard will appear here.
                </p>
              </div>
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
