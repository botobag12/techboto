import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "../supabase/server.js";
import { isAdmin } from "./roles.js";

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
 * The sign-in page (/auth/login) lands in Phase 8; until then the
 * unauthenticated redirect has no destination yet, and the admin
 * area is not linked from the public site.
 */

/**
 * Load the signed-in user and their role, if any.
 * @returns {Promise<{user: import("@supabase/supabase-js").User,
 *   role: string | null} | null>} The user and role, or null when
 *   there is no session.
 */
export async function getCurrentUserWithRole() {
  const supabase = await getSupabaseServerClient();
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
  const current = await getCurrentUserWithRole();
  if (!current) {
    redirect("/auth/login?next=/admin");
  }
  if (!isAdmin(current.role)) {
    redirect("/");
  }
  return { user: current.user, role: "admin" };
}
