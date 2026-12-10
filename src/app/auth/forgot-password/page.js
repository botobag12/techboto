import { requestPasswordResetAction } from "./actions";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import LogoMark from "@/components/LogoMark";

/**
 * Forgot-password page.
 *
 * One email field. On submit the owner gets a reset link by email;
 * the reply is the same whether or not the address is registered.
 * @returns {import("react").ReactElement}
 */
export const metadata = {
  title: "Forgot password | TechBoto",
  description:
    "Request a password reset link for your TechBoto admin account.",
  robots: { index: false, follow: false },
};

/**
 * @returns {import("react").ReactElement}
 */
export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="flex items-center gap-2.5 text-2xl font-bold text-ink">
        <LogoMark className="h-8 w-8" />
        Forgot your password?
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Enter the email address of your admin account and we will send
        you a link to set a new password. The link works once and
        expires after an hour.
      </p>
      <div className="mt-8">
        <ForgotPasswordForm action={requestPasswordResetAction} />
      </div>
    </div>
  );
}
