import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  ProfileView,
  type MyScoreboardMatch,
} from "../../features/auth/ProfileView";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Student Profile | Sabra Carrom Portal",
  description:
    "Manage your Sabaragamuwa University carrom student profile and saved scoreboard matches.",
};

async function ProfileContent() {
  const { user, profile } = await getCurrentProfile();

  if (!user) {
    redirect("/login?next=/profile");
  }

  let initialMatches: MyScoreboardMatch[] = [];

  if (profile) {
    const supabase = await createClient();
    const { data: matchRows, error: matchesError } = await supabase
      .from("scoreboard_match_totals")
      .select(
        "id, match_code, player1_name, player2_name, status, created_at, player1_total, player2_total, winner"
      )
      .order("created_at", { ascending: false });

    if (matchesError) {
      throw new Error(`Failed to load your matches: ${matchesError.message}`);
    }

    const matchIds = (matchRows ?? []).map((m) => m.id);
    const framesByMatch = new Map<
      string,
      Array<{ frameNo: number; p1: number; p2: number }>
    >();

    if (matchIds.length > 0) {
      const { data: frameRows } = await supabase
        .from("scoreboard_frames")
        .select("scoreboard_match_id, frame_no, player1_score, player2_score")
        .in("scoreboard_match_id", matchIds)
        .order("frame_no", { ascending: true });

      for (const frame of frameRows ?? []) {
        const list = framesByMatch.get(frame.scoreboard_match_id) ?? [];
        list.push({
          frameNo: frame.frame_no,
          p1: Number(frame.player1_score ?? 0),
          p2: Number(frame.player2_score ?? 0),
        });
        framesByMatch.set(frame.scoreboard_match_id, list);
      }
    }

    initialMatches = (matchRows ?? []).map((m) => ({
      id: m.id,
      matchCode: m.match_code,
      createdAt: m.created_at,
      player1Name: m.player1_name,
      player2Name: m.player2_name,
      player1Total: Number(m.player1_total ?? 0),
      player2Total: Number(m.player2_total ?? 0),
      status: m.status === "completed" ? "completed" : "in_progress",
      winner: m.winner ?? null,
      frames: framesByMatch.get(m.id) ?? [],
    }));
  }

  return (
    <ProfileView
      userId={user.id}
      email={user.email ?? ""}
      initialProfile={
        profile
          ? {
              studentId: profile.student_id,
              name: profile.full_name,
              gender: profile.gender,
              batch: profile.batch,
              role: profile.role,
            }
          : null
      }
      initialMatches={initialMatches}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-light-surface px-4 py-10 text-deep-ink">
          <p className="font-label text-sm text-primary-navy">
            Loading student profile...
          </p>
        </main>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
