import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

/**
 * Session-refresh proxy (Phase 4, slice 3 — admin access).
 *
 * The Supabase SSR server client refreshes the session when it
 * reads it, but in Server Components the refreshed cookies cannot
 * be written back (cookies() is read-only there), so without this
 * proxy a session would look expired on the next request after a
 * refresh. The proxy runs the same refresh only on authenticated
 * routes and writes the refreshed cookies onto the response.
 * Public catalogue pages deliberately bypass it: they do not read
 * the session, and running authentication there would consume
 * Worker CPU and can make otherwise cacheable ISR responses
 * private/no-store.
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
export async function proxy(request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  // Reads (and refreshes, when needed) the session so the response
  // carries fresh cookies. The result is intentionally unused: the
  // guard in the admin layout decides access.
  await supabase.auth.getUser();

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/auth/:path*",
    "/api/admin/:path*",
    "/design-system/:path*",
  ],
};
