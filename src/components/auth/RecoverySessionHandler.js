"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseRecoveryFragment } from "@/lib/auth/recovery";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

/**
 * Consumes an implicit-flow recovery fragment
 * (#access_token=...&refresh_token=...&type=recovery), which the
 * server can never see. Tokens are read once, removed from the
 * address bar/history immediately, exchanged for the cookie session
 * via setSession, and never logged or rendered. With no fragment
 * and no existing session this renders the invalid/expired state
 * with a clear retry path instead of a dead-end redirect.
 * @param {object} props
 * @param {boolean} props.hasSession - Server already found a user.
 * @param {boolean} props.hasQueryError - Return carried error params.
 * @returns {import("react").ReactElement | null}
 */
export default function RecoverySessionHandler({
  hasSession,
  hasQueryError,
}) {
  const router = useRouter();
  const started = useRef(false);
  const [state, setState] = useState(hasSession ? "ready" : "checking");

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const parsed = parseRecoveryFragment(window.location.hash);
    if (parsed.kind === "tokens") {
      // Scrub the fragment before any async work so tokens do not
      // linger in history, screenshots or copied URLs.
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
      getSupabaseBrowserClient()
        .auth.setSession({
          access_token: parsed.accessToken,
          refresh_token: parsed.refreshToken,
        })
        .then(({ error }) => {
          if (error) {
            setState("invalid");
            return;
          }
          setState("ready");
          router.replace("/auth/reset-password");
          router.refresh();
        })
        .catch(() => setState("invalid"));
      return;
    }

    if (parsed.kind === "error") {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
      if (!hasSession) queueMicrotask(() => setState("invalid"));
      return;
    }

    if (!hasSession) queueMicrotask(() => setState("invalid"));
  }, [hasQueryError, hasSession, router]);

  if (state === "ready") return null;
  if (state === "checking") {
    return (
      <p role="status" className="mt-8 max-w-md text-sm text-muted">
        Checking your reset link…
      </p>
    );
  }
  return (
    <div className="mt-8 max-w-md space-y-4">
      <p
        role="alert"
        className="rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible"
      >
        That reset link is invalid, expired or was already used.
        Request a fresh link and open it in the same browser.
      </p>
      <p className="text-sm text-muted">
        <Link
          href="/auth/forgot-password"
          className="font-medium text-brand hover:underline"
        >
          Request a new reset link
        </Link>
      </p>
    </div>
  );
}
