/**
 * Post-sign-in redirect targets (Phase 4, slice 3 — admin access).
 *
 * The `next` query parameter tells the login page where to send
 * the user after sign-in. It must never be allowed to point at
 * another site (an open redirect) or back at the sign-in page
 * itself (an infinite loop), so every value passes through here.
 */

/**
 * Resolve a post-sign-in redirect target to a safe same-site path.
 * @param {unknown} value - The raw `next` value (query parameter
 *   or form field).
 * @returns {string} The path to redirect to — the value when it is
 *   a safe same-site path, otherwise the admin dashboard.
 */
export function resolvePostLoginRedirect(value) {
  if (typeof value !== "string" || value.length === 0) {
    return "/admin";
  }
  // Same-site only: must start with a single slash, and must not
  // be the sign-in page itself (that would loop).
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value === "/auth/login" ||
    value.startsWith("/auth/login?") ||
    value.startsWith("/auth/login/")
  ) {
    return "/admin";
  }
  return value;
}
