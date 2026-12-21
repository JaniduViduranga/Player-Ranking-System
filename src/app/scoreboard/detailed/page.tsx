import type { Metadata } from "next";
import { DetailedScoreboardView } from "../../../features/scoreboard-detailed/DetailedScoreboardView";

export const metadata: Metadata = {
  title: "Detailed ICF Scoreboard | Sabra Carrom Portal",
  description:
    "Frame-by-frame ICF carrom scoreboard with automatic totals and board history.",
};

export default function DetailedScoreboardPage() {
  return <DetailedScoreboardView />;
}
