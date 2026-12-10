/**
 * The site's own origin, from the request headers (forgot-password
 * flow).
 *
 * Supabase sends the password-reset email with a `redirectTo` URL,
 * and that URL must be the site the user is actually on: localhost
 * while developing, the preview URL on Vercel, the production host
 * once deployed. There is no configured site URL in this codebase
 * (SITE_URL in src/lib/site.js is the canonical SEO host, not the
 * host serving the current request), so the origin comes from the
 * request itself — the host the browser reached, with the scheme
 * from `x-forwarded-proto` when a proxy sets it.
 * @param {Headers} headersList - The request headers (from
 *   next/headers in the Server Action; a plain Headers in tests).
 * @returns {string | null} e.g. "http://localhost:3000" or
 *   "https://preview.example.com", or null when no host was sent.
 */
export function getRequestOrigin(headersList) {
  const host =
    headersList.get("x-forwarded-host") ?? headersList.get("host");
  if (!host) return null;
  const forwardedProto = headersList
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  const protocol =
    forwardedProto ||
    (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${protocol}://${host}`;
}
