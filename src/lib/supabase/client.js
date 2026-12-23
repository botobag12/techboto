import { createBrowserClient } from "@supabase/ssr";

let browserClient;

/**
 * Browser Supabase client (anon / publishable key).
 *
 * Safe to use in Client Components: the anon key is publishable and
 * Row Level Security limits what it can see (ARCHITECTURE.md §1 rule 3).
 * Never import the service-role key here.
 *
 * The client is created lazily so importing this module never throws
 * when the environment is not configured (e.g. during `next build`
 * without `.env.local`); the error surfaces only when the client is
 * actually used.
 * @returns {import("@supabase/supabase-js").SupabaseClient}
 */
export function getSupabaseBrowserClient() {
  if (browserClient) return browserClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local (see .env.example).",
    );
  }

  browserClient = createBrowserClient(url, anonKey, {
    auth: {
      // Recovery fragments are consumed explicitly by
      // RecoverySessionHandler so tokens are scrubbed from the URL
      // exactly once; automatic URL detection could race it.
      detectSessionInUrl: false,
    },
  });
  return browserClient;
}
