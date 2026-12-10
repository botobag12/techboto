import { isAdmin } from "./roles.js";

/**
 * The admin-access decision as a pure function of the loaded session.
 *
 * This lives in its own module (no Next.js imports) so the behaviour
 * is unit-tested without mocking Next.js internals
 * (tests/admin-guards.test.js). src/lib/auth/guards.js applies the
 * decision with real redirects.
 * @param {{user: import("@supabase/supabase-js").User,
 *   role: string | null} | null} current - The loaded session, or
 *   null when there is none.
 * @returns {{ action: "allow", user: import("@supabase/supabase-js").User, role: "admin" }
 *   | { action: "redirect-login" } | { action: "redirect-home" }}
 *   The decision: allow only for an admin session; no session goes
 *   to sign-in; a signed-in non-admin goes home (no dedicated 403
 *   page yet).
 */
export function decideAdminAccess(current) {
  if (!current) return { action: "redirect-login" };
  if (!isAdmin(current.role)) return { action: "redirect-home" };
  return { action: "allow", user: current.user, role: "admin" };
}
