import { Suspense } from "react";
import { HomePage, type HomeNoticeData } from "../features/home/HomePage";
import { createPublicClient } from "@/lib/supabase/public";

const DEFAULT_NOTICE: HomeNoticeData = {
  sessionAt: "Saturday, 9:00 AM",
  venue: "Carrom Room",
  tournamentDate: null,
};

async function HomeContent() {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("match_day_notice")
    .select("session_at, venue, tournament_date")
    .eq("id", true)
    .maybeSingle();

  const notice: HomeNoticeData = {
    sessionAt: data?.session_at || DEFAULT_NOTICE.sessionAt,
    venue: data?.venue || DEFAULT_NOTICE.venue,
    tournamentDate: data?.tournament_date ?? null,
  };

  return <HomePage notice={notice} />;
}

export default function Home() {
  return (
    <Suspense fallback={<HomePage notice={DEFAULT_NOTICE} />}>
      <HomeContent />
    </Suspense>
  );
}
