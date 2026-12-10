import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "../supabase/server.js";
import { decideAdminAccess } from "./access.js";

// Re-exported so existing callers keep one import site.
export { decideAdminAccess } from "./access.js";

/**
 * Server-side auth guards for the admin area (ARCHITECTURE.md §7,
 * SECURITY.md §3).
 *
 * These run in Server Components and Route Handlers only — never in
 * the browser. They read the session from cookies through the server
 * Supabase client and the caller's role from user_accounts (the
 * owner-read RLS policy lets a signed-in user read their own row).
 * Admin writes themselves always go through the service-role client
 * after this check; the service-role key never reaches the browser.
 *
 * The sign-in page lives at /auth/login (Phase 4, slice 3); the
 * session-refresh proxy (src/proxy.js) keeps the session cookie
 * fresh so a signed-in admin is not bounced after a refresh.
 */

/**
 * Load the signed-in user and their role, if any.
 *
 * When Supabase is not configured at all there can be no session,
 * so this returns null (and the caller redirects to sign-in) instead
 * of throwing — the admin area is unreachable without a session
 * either way, and the sandbox exercises the redirect path this way.
 * Any other failure (network, malformed session) still throws.
 * @returns {Promise<{user: import("@supabase/supabase-js").User,
 *   role: string | null} | null>} The user and role, or null when
 *   there is no session.
 */
export async function getCurrentUserWithRole() {
  let supabase;
  try {
    supabase = await getSupabaseServerClient();
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("not configured")
    ) {
      return null;
    }
    throw error;
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: account } = await supabase
    .from("user_accounts")
    .select("role")
    .eq("id", user.id)
    .single();

  return { user, role: account?.role ?? null };
}

/* The guard decision itself lives in src/lib/auth/access.js — a
 * module with no Next.js imports, so the behaviour is unit-tested
 * without mocking Next.js internals (tests/admin-guards.test.js).
 * requireAdmin() below applies the decision with real redirects. */

/**
 * Require an admin session. Used by the admin layout (and, in
 * Phase 4, by admin Route Handlers).
 *
 * - No session: redirect to the sign-in page, returning to /admin.
 * - Signed in but not an admin: redirect to the homepage. (There is
 *   no dedicated 403 page yet; the admin area is not linked publicly,
 *   so this path should only be reached by a mistyped URL.)
 * @returns {Promise<{user: import("@supabase/supabase-js").User,
 *   role: "admin"}>} The admin user.
 */
export async function requireAdmin() {
  const decision = decideAdminAccess(await getCurrentUserWithRole());
  if (decision.action === "redirect-login") {
    redirect("/auth/login?next=/admin");
  }
  if (decision.action === "redirect-home") {
    redirect("/");
  }
  return { user: decision.user, role: "admin" };
}
