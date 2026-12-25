import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileView } from "../../features/auth/ProfileView";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";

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
