import { resolvePostLoginRedirect } from "./redirects.js";

/**
 * Parsing for Supabase auth-link returns.
 *
 * A recovery email can legitimately come back in three shapes:
 * PKCE (`?code=...`), a custom email template
 * (`?token_hash=...&type=recovery`), or the implicit flow
 * (`#access_token=...&refresh_token=...&type=recovery`). Fragments
 * never reach the server, so the query parser deliberately reports
 * "none" for a recovery callback with no query credential: the
 * callback then redirects to the reset page and the browser carries
 * the fragment across, where the client handler consumes it.
 *
 * Error parameters are classified, never echoed: Supabase's
 * error_description can contain link details and must not be shown
 * or logged.
 */

/** Canonical reset page path. */
export const RESET_PASSWORD_PATH = "/auth/reset-password";

function clean(value) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/**
 * @param {URLSearchParams} searchParams
 * @returns {{kind:string,next:string,isRecovery:boolean,code?:string,tokenHash?:string,type?:string}}
 */
export function parseAuthCallback(searchParams) {
  const next = resolvePostLoginRedirect(searchParams.get("next"));
  const type = clean(searchParams.get("type"));
  const isRecovery = next === RESET_PASSWORD_PATH || type === "recovery";

  if (
    searchParams.has("error") ||
    searchParams.has("error_code") ||
    searchParams.has("error_description")
  ) {
    return { kind: "error", next, isRecovery };
  }

  const code = clean(searchParams.get("code"));
  if (code) return { kind: "code", next, isRecovery, code };

  const tokenHash = clean(searchParams.get("token_hash"));
  if (tokenHash) {
    // Only recovery token hashes are accepted here. Other email
    // types are not part of this admin-only site's flow and must
    // not silently create a session through the reset route.
    if (type !== "recovery") return { kind: "error", next, isRecovery };
    return {
      kind: "token_hash",
      next: RESET_PASSWORD_PATH,
      isRecovery: true,
      tokenHash,
      type,
    };
  }

  return { kind: "none", next, isRecovery };
}

/**
 * Parse an implicit-flow URL fragment without exposing token values
 * to callers that only need the classification. The reset page's
 * client handler is the one legitimate consumer of the tokens.
 * @param {string} hash - location.hash, with or without '#'.
 * @returns {{kind:string,accessToken?:string,refreshToken?:string}}
 */
export function parseRecoveryFragment(hash) {
  const raw = typeof hash === "string" ? hash.replace(/^#/, "") : "";
  if (!raw) return { kind: "none" };
  const params = new URLSearchParams(raw);

  if (
    params.has("error") ||
    params.has("error_code") ||
    params.has("error_description")
  ) {
    return { kind: "error" };
  }

  const accessToken = clean(params.get("access_token"));
  const refreshToken = clean(params.get("refresh_token"));
  const type = clean(params.get("type"));
  if (!accessToken && !refreshToken) return { kind: "none" };
  if (!accessToken || !refreshToken || (type && type !== "recovery")) {
    return { kind: "error" };
  }
  return { kind: "tokens", accessToken, refreshToken };
}
