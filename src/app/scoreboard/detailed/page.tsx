import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DetailedScoreboardView } from "../../../features/scoreboard-detailed/DetailedScoreboardView";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";

export const metadata: Metadata = {
  title: "Detailed ICF Scoreboard | Sabra Carrom Portal",
  description:
    "Frame-by-frame ICF carrom scoreboard with automatic totals and board history.",
};

async function DetailedScoreboardContent() {
  const { user, profile } = await getCurrentProfile();

  if (!user) {
    redirect("/login?next=/scoreboard/detailed");
  }

  if (!profile) {
    redirect("/profile");
  }

  return <DetailedScoreboardView />;
}

export default function DetailedScoreboardPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-light-surface px-4 py-10 text-deep-ink">
          <p className="font-label text-sm text-primary-navy">
            Loading Detailed Scoreboard...
          </p>
        </main>
      }
    >
      <DetailedScoreboardContent />
    </Suspense>
  );
}
