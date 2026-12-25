import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboardView } from "../../features/admin/AdminDashboardView";
import type {
  MatchDayNotice,
  OfficialMatchRecord,
  RosterPlayer,
} from "../../features/admin/types";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin Dashboard | Sabra Carrom Portal",
  description:
    "Manage official carrom ranking matches, squad roster, and home match-day notices.",
};

async function AdminContent() {
  const { user, profile, role } = await getCurrentProfile();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (!profile) {
    redirect("/profile");
  }

  if (role !== "admin") {
    redirect("/");
  }

  const supabase = await createClient();

  const [playersResult, seasonResult, noticeResult] = await Promise.all([
    supabase
      .from("players")
      .select(
        "id, profile_id, is_active, profiles!inner(student_id, full_name, gender, batch)"
      )
      .order("created_at", { ascending: true }),
    supabase
      .from("seasons")
      .select("id, name")
      .eq("is_current", true)
      .maybeSingle(),
    supabase
      .from("match_day_notice")
      .select("session_at, venue, tournament_date")
      .eq("id", true)
      .maybeSingle(),
  ]);

  if (playersResult.error) {
    throw new Error(`Failed to load players: ${playersResult.error.message}`);
  }
  if (seasonResult.error) {
    throw new Error(
      `Failed to load current season: ${seasonResult.error.message}`
    );
  }
  if (noticeResult.error) {
    throw new Error(
      `Failed to load match-day notice: ${noticeResult.error.message}`
    );
  }

  const initialPlayers: RosterPlayer[] = (playersResult.data ?? []).map(
    (row) => {
      const profileData = Array.isArray(row.profiles)
        ? row.profiles[0]
        : row.profiles;
      return {
        id: row.id,
        profileId: row.profile_id,
        studentId: profileData.student_id,
        fullName: profileData.full_name,
        gender: profileData.gender === "girl" ? "girl" : "boy",
        batch: profileData.batch,
        isActive: row.is_active,
      };
    }
  );

  const playerNameById = new Map(
    initialPlayers.map((p) => [p.id, p.fullName] as const)
  );

  let initialMatches: OfficialMatchRecord[] = [];

  if (seasonResult.data?.id) {
    const { data: matchRows, error: matchesError } = await supabase
      .from("ranking_matches")
      .select(
        "id, match_code, match_date, gender, player1_id, player2_id, player1_score, player2_score"
      )
      .eq("season_id", seasonResult.data.id)
      .is("deleted_at", null)
      .order("match_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (matchesError) {
      throw new Error(`Failed to load matches: ${matchesError.message}`);
    }

    initialMatches = (matchRows ?? []).map((row) => ({
      id: row.id,
      matchCode: row.match_code,
      date: row.match_date,
      division: row.gender === "girl" ? "girls" : "boys",
      player1Id: row.player1_id,
      player1Name: playerNameById.get(row.player1_id) ?? "Unknown Player",
      player1Score: row.player1_score,
      player2Id: row.player2_id,
      player2Name: playerNameById.get(row.player2_id) ?? "Unknown Player",
      player2Score: row.player2_score,
    }));
  }

  const initialNotice: MatchDayNotice = {
    sessionDateTime: noticeResult.data?.session_at ?? "Saturday, 9:00 AM",
    venue: noticeResult.data?.venue ?? "Carrom Room",
    tournamentDate: noticeResult.data?.tournament_date ?? "",
  };

  return (
    <AdminDashboardView
      initialPlayers={initialPlayers}
      initialMatches={initialMatches}
      initialSeasonName={seasonResult.data?.name ?? "Season 1"}
      initialNotice={initialNotice}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-light-surface px-4 py-10 text-deep-ink">
          <p className="font-label text-sm text-primary-navy">
            Verifying admin access...
          </p>
        </main>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
