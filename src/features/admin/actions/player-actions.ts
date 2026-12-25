"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { createClient } from "@/lib/supabase/server";
import type {
  GenderCode,
  RegisteredProfileMatch,
  RosterPlayer,
} from "../types";

type ActionResult<T = void> = [T] extends [void]
  ? { ok: true } | { ok: false; error: string }
  : { ok: true; data: T } | { ok: false; error: string };

async function requireAdmin() {
  const { user, role } = await getCurrentProfile();
  if (!user || role !== "admin") {
    return null;
  }
  return await createClient();
}

function formatDbError(message: string, code?: string): string {
  const lower = message.toLowerCase();
  if (
    code === "23505" &&
    (lower.includes("student_id") || lower.includes("profiles_student_id_key"))
  ) {
    return "That Student ID is already assigned to another registered user.";
  }
  if (
    code === "23505" &&
    (lower.includes("profile_id") || lower.includes("players_profile_id_key"))
  ) {
    return "This user is already on the squad roster.";
  }
  if (lower.includes("row-level security") || code === "42501") {
    return "Admin permission is required to perform this action.";
  }
  return message;
}

export async function lookupProfileByStudentIdAction(
  studentIdInput: string
): Promise<ActionResult<RegisteredProfileMatch>> {
  const supabase = await requireAdmin();
  if (!supabase) {
    return { ok: false, error: "Admin access is required." };
  }

  const normalizedId = studentIdInput.trim().toUpperCase();
  if (!normalizedId) {
    return { ok: false, error: "Enter a Student ID to search." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, student_id, full_name, gender, batch")
    .ilike("student_id", normalizedId)
    .maybeSingle();

  if (profileError) {
    return {
      ok: false,
      error: formatDbError(profileError.message, profileError.code),
    };
  }

  if (!profile) {
    return {
      ok: false,
      error: `No registered user found with Student ID "${normalizedId}". The student must sign in with Google and complete their profile first.`,
    };
  }

  const { data: existingPlayer, error: playerError } = await supabase
    .from("players")
    .select("id")
    .eq("profile_id", profile.id)
    .maybeSingle();

  if (playerError) {
    return {
      ok: false,
      error: formatDbError(playerError.message, playerError.code),
    };
  }

  return {
    ok: true,
    data: {
      id: profile.id,
      studentId: profile.student_id,
      fullName: profile.full_name,
      gender: profile.gender === "girl" ? "girl" : "boy",
      batch: profile.batch,
      alreadyPlayer: Boolean(existingPlayer),
    },
  };
}

export async function addPlayerAction(
  profileId: string
): Promise<ActionResult<RosterPlayer>> {
  const supabase = await requireAdmin();
  if (!supabase) {
    return { ok: false, error: "Admin access is required." };
  }

  if (!profileId) {
    return { ok: false, error: "Select a registered user first." };
  }

  const { data: inserted, error: insertError } = await supabase
    .from("players")
    .insert({
      profile_id: profileId,
      is_active: true,
    })
    .select(
      "id, profile_id, is_active, profiles!inner(student_id, full_name, gender, batch)"
    )
    .single();

  if (insertError) {
    return {
      ok: false,
      error: formatDbError(insertError.message, insertError.code),
    };
  }

  const profileRow = Array.isArray(inserted.profiles)
    ? inserted.profiles[0]
    : inserted.profiles;

  revalidatePath("/admin");
  revalidatePath("/rankings");

  return {
    ok: true,
    data: {
      id: inserted.id,
      profileId: inserted.profile_id,
      studentId: profileRow.student_id,
      fullName: profileRow.full_name,
      gender: profileRow.gender === "girl" ? "girl" : "boy",
      batch: profileRow.batch,
      isActive: inserted.is_active,
    },
  };
}

export async function setPlayerActiveAction(
  playerId: string,
  isActive: boolean
): Promise<ActionResult> {
  const supabase = await requireAdmin();
  if (!supabase) {
    return { ok: false, error: "Admin access is required." };
  }

  const { error } = await supabase
    .from("players")
    .update({ is_active: isActive })
    .eq("id", playerId);

  if (error) {
    return { ok: false, error: formatDbError(error.message, error.code) };
  }

  revalidatePath("/admin");
  revalidatePath("/rankings");

  return { ok: true };
}

export async function updatePlayerProfileAction(input: {
  profileId: string;
  studentId: string;
  fullName: string;
  gender: GenderCode;
  batch: string;
}): Promise<ActionResult> {
  const supabase = await requireAdmin();
  if (!supabase) {
    return { ok: false, error: "Admin access is required." };
  }

  const studentId = input.studentId.trim().toUpperCase();
  const fullName = input.fullName.trim();
  const batch = input.batch.trim();

  if (!studentId) {
    return { ok: false, error: "Student ID is required." };
  }
  if (!fullName) {
    return { ok: false, error: "Full name is required." };
  }
  if (!batch) {
    return { ok: false, error: "Batch is required." };
  }
  if (input.gender !== "boy" && input.gender !== "girl") {
    return { ok: false, error: "Gender must be boy or girl." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      student_id: studentId,
      full_name: fullName,
      gender: input.gender,
      batch,
    })
    .eq("id", input.profileId);

  if (error) {
    return { ok: false, error: formatDbError(error.message, error.code) };
  }

  revalidatePath("/admin");
  revalidatePath("/rankings");

  return { ok: true };
}
