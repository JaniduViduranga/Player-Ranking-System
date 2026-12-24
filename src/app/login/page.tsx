import type { Metadata } from "next";
import { AdminLoginView } from "../../features/auth/AdminLoginView";

export const metadata: Metadata = {
  title: "Admin Login | Sabra Carrom Portal",
  description: "Restricted admin login for Sabaragamuwa University carrom team officials.",
};

export default function LoginPage() {
  return <AdminLoginView />;
}
