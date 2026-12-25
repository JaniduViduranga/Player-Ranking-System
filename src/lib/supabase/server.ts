import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

function getServerEnv(): { url: string; anonKey: string } {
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
 * Cookie-based Supabase client for Server Components, Server Actions, and Route Handlers.
 * Uses Next.js 16 async cookies().
 */
export async function createClient() {
  const { url, anonKey } = getServerEnv();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where setting cookies is not allowed.
          // Session refresh cookies should be handled in Proxy/Route Handlers.
        }
      },
    },
  });
}
