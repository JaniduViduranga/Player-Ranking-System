"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { createClient } from "@/lib/supabase/server";
import type { MatchDayNotice } from "../types";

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

function formatExtrasDbError(message: string, code?: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("row-level security") || code === "42501") {
    return "Admin permission is required to perform this action.";
  }
  return message;
}

export async function startNewSeasonAction(
  seasonNameInput: string
): Promise<ActionResult<{ seasonName: string }>> {
  const supabase = await requireAdmin();
  if (!supabase) {
    return { ok: false, error: "Admin access is required." };
  }

  const trimmedName = seasonNameInput.trim();
  if (!trimmedName) {
    return { ok: false, error: "Please enter a name for the new season." };
  }

  const { error } = await supabase.rpc("start_new_season", {
    name: trimmedName,
  });

  if (error) {
    return {
      ok: false,
      error: formatExtrasDbError(error.message, error.code),
    };
  }

  revalidatePath("/admin");
  revalidatePath("/rankings");
  revalidatePath("/");

  return {
    ok: true,
    data: { seasonName: trimmedName },
  };
}

export async function updateMatchDayNoticeAction(
  input: MatchDayNotice
): Promise<ActionResult<MatchDayNotice>> {
  const supabase = await requireAdmin();
  if (!supabase) {
    return { ok: false, error: "Admin access is required." };
  }

  const sessionDateTime = input.sessionDateTime.trim();
  const venue = input.venue.trim();
  const tournamentDate = input.tournamentDate.trim();

  if (!sessionDateTime) {
    return {
      ok: false,
      error: "Next ranking session date/time is required.",
    };
  }
  if (!venue) {
    return { ok: false, error: "Venue is required." };
  }

  const { error } = await supabase.from("match_day_notice").upsert(
    {
      id: true,
      session_at: sessionDateTime,
      venue,
      tournament_date: tournamentDate || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    return {
      ok: false,
      error: formatExtrasDbError(error.message, error.code),
    };
  }

  revalidatePath("/admin");
  revalidatePath("/");

  return {
    ok: true,
    data: {
      sessionDateTime,
      venue,
      tournamentDate,
    },
  };
}
