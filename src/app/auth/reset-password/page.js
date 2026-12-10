import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { resetPasswordAction } from "./actions";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import LogoMark from "@/components/LogoMark";

/**
 * Reset-password page.
 *
 * Reached from the email link, after /auth/callback exchanges the
 * code for a recovery session. The page requires that session: with
 * no signed-in user — a direct visit, an expired link, an already
 * used link — the user is sent back to sign-in with a plain
 * reason instead of seeing the form.
 * @returns {Promise<import("react").JSX.Element>}
 */
export const metadata = {
  title: "Reset your password | TechBoto",
  description: "Set a new password for your TechBoto admin account.",
  robots: { index: false, follow: false },
};

/**
 * @returns {Promise<import("react").JSX.Element>}
 */
export default async function ResetPasswordPage() {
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

  if (!user) {
    redirect("/auth/login?error=reset");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="flex items-center gap-2.5 text-2xl font-bold text-ink">
        <LogoMark className="h-8 w-8" />
        Set a new password
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Choose a new password for {user.email}. Use at least 8
        characters.
      </p>
      <div className="mt-8">
        <ResetPasswordForm action={resetPasswordAction} />
      </div>
    </div>
  );
}
