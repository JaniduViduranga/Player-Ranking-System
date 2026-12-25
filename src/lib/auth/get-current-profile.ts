import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export type UserRole = "admin" | "user";
export type ProfileGender = "boy" | "girl";

export interface UserProfile {
  id: string;
  student_id: string;
  full_name: string;
  gender: ProfileGender;
  batch: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface CurrentProfileResult {
  user: User | null;
  profile: UserProfile | null;
  role: UserRole | null;
}

/**
 * Fetches the authenticated Supabase user and their `public.profiles` row on the server.
 */
export async function getCurrentProfile(): Promise<CurrentProfileResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { user: null, profile: null, role: null };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      "id, student_id, full_name, gender, batch, role, created_at, updated_at"
    )
    .eq("id", user.id)
    .maybeSingle<UserProfile>();

  if (profileError || !profile) {
    return { user, profile: null, role: null };
  }

  const role: UserRole = profile.role === "admin" ? "admin" : "user";

  return {
    user,
    profile: {
      ...profile,
      role,
    },
    role,
  };
}
