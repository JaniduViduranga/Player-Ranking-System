import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginView } from "../../features/auth/LoginView";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";

export const metadata: Metadata = {
  title: "Sign In | Sabra Carrom Portal",
  description:
    "Sign in with Google to access your Sabaragamuwa University carrom profile and Detailed Scoreboard.",
};

function getSafeNextPath(nextParam: string | string[] | undefined): string {
  const value = Array.isArray(nextParam) ? nextParam[0] : nextParam;
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }
  return value;
}

function getErrorMessage(errorParam: string | string[] | undefined): string | null {
  const code = Array.isArray(errorParam) ? errorParam[0] : errorParam;
  if (!code) return null;
  if (code === "auth_failed" || code === "missing_code" || code === "user_missing") {
    return "Google sign-in could not be completed. Please try again.";
  }
  return "Authentication failed. Please try again.";
}

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>;
}) {
  const params = await searchParams;
  const nextPath = getSafeNextPath(params.next);
  const initialError = getErrorMessage(params.error);

  const { user, profile } = await getCurrentProfile();

  if (user) {
    if (!profile) {
      redirect("/profile");
    }
    redirect(nextPath);
  }

  return <LoginView nextPath={nextPath} initialError={initialError} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-light-surface px-4 py-10 text-deep-ink">
          <p className="font-label text-sm text-primary-navy">Loading sign-in...</p>
        </main>
      }
    >
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
