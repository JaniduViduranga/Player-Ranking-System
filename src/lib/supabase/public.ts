import { createClient as createSupabaseClient } from "@supabase/supabase-js";

function getPublicEnv(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables."
    );
  }

  return { url, anonKey };
}

/**
 * Plain Supabase client for public read-only queries (e.g. player_stats,
 * match_day_notice, about_content) without reading request cookies.
 */
export function createPublicClient() {
  const { url, anonKey } = getPublicEnv();
  return createSupabaseClient(url, anonKey);
}
