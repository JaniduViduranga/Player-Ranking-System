import type { Metadata } from "next";
import { SimpleScoreboardView } from "../../../features/scoreboard-simple/SimpleScoreboardView";

export const metadata: Metadata = {
  title: "Simple Scoreboard | Sabra Carrom Portal",
  description:
    "Live standalone carrom scoreboard with timer, board counter, and browser persistence.",
};

export default function SimpleScoreboardPage() {
  return <SimpleScoreboardView />;
}
