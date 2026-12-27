import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import {
  PREVIEW_ROBOTS_DIRECTIVE,
  getRequestHost,
  shouldNoindexHost,
} from "@/lib/seo/indexing";

/**
 * Session-refresh proxy (Phase 4, slice 3 — admin access).
 *
 * The Supabase SSR server client refreshes the session when it
 * reads it, but in Server Components the refreshed cookies cannot
 * be written back (cookies() is read-only there), so without this
 * proxy a session would look expired on the next request after a
 * refresh. The proxy runs the same refresh only on authenticated
 * routes and writes the refreshed cookies onto the response.
 * Public catalogue pages bypass authentication: they do not read the
 * session, and running authentication there would consume Worker CPU
 * and can make otherwise cacheable ISR responses private/no-store.
 * The proxy still runs a tiny host check on public routes so preview
 * hosts receive X-Robots-Tag per request, outside the host-free ISR
 * cache; production hosts receive no extra header.
 *
 * It deliberately does NOT redirect or check roles: the admin
 * guard (src/lib/auth/guards.js, applied in the admin layout)
 * stays the single place that decides access, so the redirect
 * behaviour it is tested for does not change.
 *
 * When Supabase is not configured at all (no .env.local, e.g. the
 * sandbox) the proxy is a pass-through — the admin guard already
 * treats that as "no session" and redirects to sign-in.
 * @param {import("next/server").NextRequest} request - The request.
 * @returns {Promise<import("next/server").NextResponse>} The response.
 */
const AUTH_ROUTE_PREFIXES = ["/admin", "/auth", "/api/admin", "/design-system"];

/**
 * Whether a route needs Supabase session refresh.
 * @param {string} pathname - Request pathname.
 * @returns {boolean} True for admin/auth routes.
 */
function isAuthRoute(pathname) {
  return AUTH_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Proxy entrypoint: preview indexing header plus auth session refresh.
 * @param {import("next/server").NextRequest} request - Incoming request.
 * @returns {Promise<import("next/server").NextResponse>} Response.
 */
export async function proxy(request) {
  const preview = shouldNoindexHost(getRequestHost(request.headers));
  const withPreviewHeader = (response) => {
    if (preview) {
      response.headers.set("x-robots-tag", PREVIEW_ROBOTS_DIRECTIVE);
    }
    return response;
  };

  if (!isAuthRoute(request.nextUrl.pathname)) {
    return withPreviewHeader(NextResponse.next());
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    return withPreviewHeader(NextResponse.next());
  }

  let supabaseResponse = withPreviewHeader(NextResponse.next({ request }));

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = withPreviewHeader(
          NextResponse.next({ request }),
        );
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  // Reads (and refreshes, when needed) the session so the response
  // carries fresh cookies. The result is intentionally unused: the
  // guard in the admin layout decides access.
  try {
    await supabase.auth.getUser();
  } catch {
    // Session refresh failure must not 500 admin/auth; the admin
    // layout guard still decides access on the next check.
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    // All page/API/metadata routes for the preview X-Robots-Tag host
    // check; static assets and image files do not need the header.
    "/((?!_next/static|_next/image|favicon.ico|images/|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|map|woff|woff2|ttf|otf)$).*)",
  ],
};
