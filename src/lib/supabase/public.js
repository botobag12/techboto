import { createClient } from "@supabase/supabase-js";

let publicClient;

/**
 * Cookie-free public Supabase client (anon / publishable key).
 *
 * For public, unauthenticated reads only — the product catalogue,
 * active compatibility rules and anything else Row Level Security
 * already exposes to anonymous visitors. It never touches
 * `next/headers` and never reads or writes cookies, so pages that
 * fetch through it stay statically renderable: the same reads
 * through the cookie-based server client made every public page
 * throw `app-static-to-dynamic-error` at runtime instead ("Page
 * changed from static to dynamic at runtime, reason: cookies",
 * 2026-12-11).
 *
 * Row Level Security applies exactly as it does in the browser:
 * the anon key sees active categories/types/brands and
 * `status = 'published'` products only, and nothing else. The
 * service-role key is never used here. Anything that genuinely
 * needs a session — auth actions, the admin guard, the proxy —
 * keeps using getSupabaseServerClient() in ./server.js.
 *
 * The client is created lazily so importing this module never
 * throws when the environment is not configured; the error
 * surfaces only when the client is actually used.
 * @returns {import("@supabase/supabase-js").SupabaseClient}
 */
export function getSupabasePublicClient() {
  if (typeof window !== "undefined") {
    throw new Error(
      "getSupabasePublicClient() must only be called on the server: " +
        "use the browser client in src/lib/supabase/client.js instead.",
    );
  }

  if (publicClient) return publicClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local (see .env.example).",
    );
  }

  publicClient = createClient(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  return publicClient;
}
