import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { resolvePostLoginRedirect } from "@/lib/auth/redirects";

/**
 * Auth callback (Phase 4, slice 3 — admin access).
 *
 * Supabase email links (confirmation, recovery, magic link) return
 * here with a `code`. The code is exchanged for a session and the
 * user is sent to the validated `next` target. Without a code — or
 * when the exchange fails — the user goes back to sign-in with a
 * plain-language reason instead of a crash page.
 * @param {Request} request - The callback request.
 * @returns {Promise<import("next/server").NextResponse>} The redirect.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const next = resolvePostLoginRedirect(searchParams.get("next"));
  const loginUrl = (error) =>
    new URL(`/auth/login${error ? `?error=${error}` : ""}`, request.url);
  // A failed recovery link is a reset problem, not a sign-in
  // problem: the reset page's own message tells the user to
  // request a new link. Every other link keeps the existing
  // behaviour, including the separate "callback" reason when the
  // code exchange itself fails.
  const linkError = next === "/auth/reset-password" ? "reset" : "link";
  const exchangeError =
    next === "/auth/reset-password" ? "reset" : "callback";

  if (searchParams.get("error") || !code) {
    return NextResponse.redirect(loginUrl(linkError));
  }

  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
  } catch {
    return NextResponse.redirect(loginUrl(exchangeError));
  }

  return NextResponse.redirect(new URL(next, request.url));
}
