import type { Metadata } from "next";
import { ProfileView } from "../../features/auth/ProfileView";

export const metadata: Metadata = {
  title: "Student Profile | Sabra Carrom Portal",
  description:
    "Manage your Sabaragamuwa University carrom student profile and saved scoreboard matches.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
