import type { Metadata } from "next";
import { AdminDashboardView } from "../../features/admin/AdminDashboardView";

export const metadata: Metadata = {
  title: "Admin Dashboard | Sabra Carrom Portal",
  description:
    "Manage official carrom ranking matches, squad roster, and home match-day notices.",
};

export default function AdminPage() {
  return <AdminDashboardView />;
}
