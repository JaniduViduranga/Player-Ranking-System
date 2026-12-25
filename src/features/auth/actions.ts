"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { createClient } from "@/lib/supabase/server";

type ActionResult = { ok: true } | { ok: false; error: string };

export async function softDeleteMyMatchAction(
  matchId: string
): Promise<ActionResult> {
  const { user, profile } = await getCurrentProfile();
  if (!user || !profile) {
    return { ok: false, error: "Authentication required." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("scoreboard_matches")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", matchId)
    .eq("judge_id", user.id)
    .is("deleted_at", null);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/profile");
  return { ok: true };
}
