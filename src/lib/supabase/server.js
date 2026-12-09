import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/**
 * Server Supabase client (anon / publishable key + cookies).
 *
 * For use in Server Components, Server Actions and Route Handlers.
 * It reads the user's session from cookies and respects Row Level
 * Security exactly as the browser client does. All writes go through
 * Route Handlers that validate input (Zod) and check the session and
 * role first — never write directly from a Server Component.
 *
 * Created per request (cookies are request-scoped), so this is an
 * async factory, not a singleton.
 * @returns {Promise<import("@supabase/supabase-js").SupabaseClient>}
 */
export async function getSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local (see .env.example).",
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // setAll is called from Server Components, where setting
          // cookies is not allowed — the middleware refreshes the
          // session instead. Reads still work.
        }
      },
    },
  });
}
