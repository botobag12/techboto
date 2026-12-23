import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import {
  parseAuthCallback,
  RESET_PASSWORD_PATH,
} from "@/lib/auth/recovery";

/**
 * Auth callback for Supabase email links.
 *
 * Handles every legitimate return shape: PKCE `?code=`, custom
 * template `?token_hash=...&type=recovery`, and error parameters.
 * An implicit-flow recovery return carries tokens in the URL
 * fragment, which never reaches this handler; for a recovery
 * callback with no query credential we redirect to the reset page
 * (a Location without a fragment lets the browser carry the
 * original fragment across), where the client handler consumes it.
 * Error details from Supabase are classified, never echoed.
 * @param {Request} request
 * @returns {Promise<import("next/server").NextResponse>}
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const parsed = parseAuthCallback(searchParams);
  const loginError = parsed.isRecovery ? "reset" : "link";
  const loginUrl = new URL(`/auth/login?error=${loginError}`, request.url);

  if (parsed.kind === "error") {
    return NextResponse.redirect(loginUrl);
  }
  if (parsed.kind === "none") {
    if (parsed.isRecovery) {
      return NextResponse.redirect(
        new URL(RESET_PASSWORD_PATH, request.url),
      );
    }
    return NextResponse.redirect(loginUrl);
  }

  try {
    const supabase = await getSupabaseServerClient();
    const { error } =
      parsed.kind === "code"
        ? await supabase.auth.exchangeCodeForSession(parsed.code)
        : await supabase.auth.verifyOtp({
            token_hash: parsed.tokenHash,
            type: "recovery",
          });
    if (error) throw error;
  } catch {
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.redirect(new URL(parsed.next, request.url));
}
