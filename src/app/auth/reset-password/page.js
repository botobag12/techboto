import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { resetPasswordAction } from "./actions";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import RecoverySessionHandler from "@/components/auth/RecoverySessionHandler";
import LogoMark from "@/components/LogoMark";

/**
 * Reset-password page.
 *
 * Normally reached after /auth/callback exchanged the email link
 * for a recovery session. It also tolerates returns that land here
 * directly: `?code=` / `?token_hash=` are forwarded to the callback
 * route handler (only a route handler can persist the session
 * cookies), and an implicit-flow `#access_token=...` fragment is
 * consumed client-side by RecoverySessionHandler. With no session
 * and no usable link the page shows a clear invalid/expired
 * message with a retry link instead of a dead end.
 * @returns {Promise<import("react").JSX.Element>}
 */
export const metadata = {
  title: "Reset your password",
  description: "Set a new password for your TechBoto admin account.",
  robots: { index: false, follow: false },
};

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
export default async function ResetPasswordPage({ searchParams }) {
  const params = (await searchParams) ?? {};
  const code = typeof params.code === "string" ? params.code : "";
  const tokenHash =
    typeof params.token_hash === "string" ? params.token_hash : "";
  if (code || tokenHash) {
    const callback = new URLSearchParams({
      next: "/auth/reset-password",
    });
    if (code) callback.set("code", code);
    if (tokenHash) {
      callback.set("token_hash", tokenHash);
      callback.set("type", "recovery");
    }
    redirect(`/auth/callback?${callback.toString()}`);
  }
  const hasQueryError = Boolean(
    params.error || params.error_code || params.error_description,
  );

  let user = null;
  try {
    const supabase = await getSupabaseServerClient();
    const {
      data: { user: sessionUser },
    } = await supabase.auth.getUser();
    user = sessionUser;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("not configured")
    ) {
      redirect("/auth/login?error=callback");
    }
    throw error;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="flex items-center gap-2.5 text-2xl font-bold text-ink">
        <LogoMark className="h-8 w-8" />
        Set a new password
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        {user
          ? `Choose a new password for ${user.email}. Use at least 8 characters.`
          : "Use the reset link from your email to choose a new password."}
      </p>
      <RecoverySessionHandler
        hasSession={Boolean(user)}
        hasQueryError={hasQueryError}
      />
      {user ? (
        <div className="mt-8">
          <ResetPasswordForm action={resetPasswordAction} />
        </div>
      ) : null}
    </div>
  );
}
