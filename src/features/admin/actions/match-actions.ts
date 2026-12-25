"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { createClient } from "@/lib/supabase/server";
import type { Division, GenderCode } from "../types";

type ActionResult<T = void> = [T] extends [void]
  ? { ok: true } | { ok: false; error: string }
  : { ok: true; data: T } | { ok: false; error: string };

export interface SavedMatchPayload {
  id: string;
  matchCode: string;
  date: string;
  division: Division;
  player1Id: string;
  player1Score: number;
  player2Id: string;
  player2Score: number;
}

async function requireAdmin() {
  const { user, role } = await getCurrentProfile();
  if (!user || role !== "admin") {
    return null;
  }
  return await createClient();
}

function formatMatchDbError(message: string, code?: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("must match the match category")) {
    return "Both selected players must belong to the selected category (Boys or Girls).";
  }
  if (lower.includes("must be active")) {
    return "Both selected players must be active in the squad.";
  }
  if (lower.includes("ranking_matches_check") || lower.includes("player1_id <> player2_id")) {
    return "Player 1 and Player 2 cannot be the same player.";
  }
  if (lower.includes("row-level security") || code === "42501") {
    return "Admin permission is required to perform this action.";
  }
  return message;
}

function validateMatchInput(input: {
  gender: GenderCode;
  matchDate: string;
  player1Id: string;
  player2Id: string;
  player1Score: number;
  player2Score: number;
}): string | null {
  if (input.gender !== "boy" && input.gender !== "girl") {
    return "Invalid match category.";
  }
  if (!input.matchDate) {
    return "Please select a match date.";
  }
  if (!input.player1Id || !input.player2Id) {
    return "Both players must be selected.";
  }
  if (input.player1Id === input.player2Id) {
    return "Player 1 and Player 2 cannot be the same player.";
  }
  if (
    !Number.isInteger(input.player1Score) ||
    !Number.isInteger(input.player2Score) ||
    input.player1Score < 0 ||
    input.player1Score > 25 ||
    input.player2Score < 0 ||
    input.player2Score > 25
  ) {
    return "Final scores must be whole numbers between 0 and 25.";
  }
  return null;
}

export async function createRankingMatchAction(input: {
  gender: GenderCode;
  matchDate: string;
  player1Id: string;
  player2Id: string;
  player1Score: number;
  player2Score: number;
}): Promise<ActionResult<SavedMatchPayload>> {
  const supabase = await requireAdmin();
  if (!supabase) {
    return { ok: false, error: "Admin access is required." };
  }

  const validationError = validateMatchInput(input);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  const { data, error } = await supabase
    .from("ranking_matches")
    .insert({
      gender: input.gender,
      match_date: input.matchDate,
      player1_id: input.player1Id,
      player2_id: input.player2Id,
      player1_score: input.player1Score,
      player2_score: input.player2Score,
    })
    .select(
      "id, match_code, match_date, gender, player1_id, player2_id, player1_score, player2_score"
    )
    .single();

  if (error) {
    return {
      ok: false,
      error: formatMatchDbError(error.message, error.code),
    };
  }

  revalidatePath("/admin");
  revalidatePath("/rankings");

  return {
    ok: true,
    data: {
      id: data.id,
      matchCode: data.match_code,
      date: data.match_date,
      division: data.gender === "girl" ? "girls" : "boys",
      player1Id: data.player1_id,
      player1Score: data.player1_score,
      player2Id: data.player2_id,
      player2Score: data.player2_score,
    },
  };
}

export async function updateRankingMatchAction(input: {
  matchId: string;
  gender: GenderCode;
  matchDate: string;
  player1Id: string;
  player2Id: string;
  player1Score: number;
  player2Score: number;
}): Promise<ActionResult<SavedMatchPayload>> {
  const supabase = await requireAdmin();
  if (!supabase) {
    return { ok: false, error: "Admin access is required." };
  }

  if (!input.matchId) {
    return { ok: false, error: "Missing match ID." };
  }

  const validationError = validateMatchInput(input);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  const { data, error } = await supabase
    .from("ranking_matches")
    .update({
      gender: input.gender,
      match_date: input.matchDate,
      player1_id: input.player1Id,
      player2_id: input.player2Id,
      player1_score: input.player1Score,
      player2_score: input.player2Score,
    })
    .eq("id", input.matchId)
    .is("deleted_at", null)
    .select(
      "id, match_code, match_date, gender, player1_id, player2_id, player1_score, player2_score"
    )
    .single();

  if (error) {
    return {
      ok: false,
      error: formatMatchDbError(error.message, error.code),
    };
  }

  revalidatePath("/admin");
  revalidatePath("/rankings");

  return {
    ok: true,
    data: {
      id: data.id,
      matchCode: data.match_code,
      date: data.match_date,
      division: data.gender === "girl" ? "girls" : "boys",
      player1Id: data.player1_id,
      player1Score: data.player1_score,
      player2Id: data.player2_id,
      player2Score: data.player2_score,
    },
  };
}

export async function softDeleteRankingMatchAction(
  matchId: string
): Promise<ActionResult> {
  const supabase = await requireAdmin();
  if (!supabase) {
    return { ok: false, error: "Admin access is required." };
  }

  if (!matchId) {
    return { ok: false, error: "Missing match ID." };
  }

  const { error } = await supabase
    .from("ranking_matches")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", matchId)
    .is("deleted_at", null);

  if (error) {
    return {
      ok: false,
      error: formatMatchDbError(error.message, error.code),
    };
  }

  revalidatePath("/admin");
  revalidatePath("/rankings");

  return { ok: true };
}
