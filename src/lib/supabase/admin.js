import { createClient } from "@supabase/supabase-js";

let adminClient;

/**
 * Service-role Supabase client (server only).
 *
 * Bypasses Row Level Security. Used only by Route Handlers and Server
 * Components that perform admin writes (product publish/verify, audit
 * rows, role changes) after validating input and checking the caller's
 * session and role in code. The service-role key must never reach the
 * browser — importing this module from client code throws.
 *
 * The client is created lazily so importing this module never throws
 * when the environment is not configured; the error surfaces only
 * when the client is actually used.
 * @returns {import("@supabase/supabase-js").SupabaseClient}
 */
export function getSupabaseAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error(
      "getSupabaseAdminClient() must only be called on the server: " +
        "the service-role key must never be used in the browser.",
    );
  }

  if (adminClient) return adminClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Supabase service role is not configured: set " +
        "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in " +
        ".env.local (see .env.example).",
    );
  }

  adminClient = createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  return adminClient;
}
