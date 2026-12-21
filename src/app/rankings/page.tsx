import type { Metadata } from "next";
import { INITIAL_MOCK_RANKINGS } from "../../features/rankings/mock-rankings";
import { RankingsView } from "../../features/rankings/RankingsView";

export const metadata: Metadata = {
  title: "Official Squad Rankings | Sabra Carrom Portal",
  description:
    "View official Sabaragamuwa University boys' and girls' carrom squad rankings.",
};

export default function RankingsPage() {
  return <RankingsView rows={INITIAL_MOCK_RANKINGS} />;
}
