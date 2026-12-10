import { resolvePostLoginRedirect } from "@/lib/auth/redirects";
import { signInAction } from "./actions";
import LoginForm from "@/components/auth/LoginForm";
import LogoMark from "@/components/LogoMark";

/**
 * Sign-in page (Phase 4, slice 3 — admin access).
 *
 * This is the destination the admin guard redirects to, so it
 * lives outside /admin (putting it under the guard would loop).
 * The `next` target is validated here and again in the action;
 * `error` carries a plain-language reason from the auth callback
 * (e.g. an expired sign-in link).
 * @returns {import("react").ReactElement}
 */
export const metadata = {
  title: "Sign in | TechBoto",
  description: "Sign in to the TechBoto admin dashboard.",
  robots: { index: false, follow: false },
};

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  const next = resolvePostLoginRedirect(params?.next);
  const errorCode = typeof params?.error === "string" ? params.error : "";
  const error =
    errorCode === "link"
      ? "That sign-in link has expired or was already used. Sign in with your email and password instead."
      : errorCode === "callback"
        ? "Sign-in could not be completed. Sign in with your email and password instead."
        : errorCode === "reset"
          ? "That reset link is invalid or expired. Request a new one."
          : "";
  const messageCode =
    typeof params?.message === "string" ? params.message : "";
  const message =
    messageCode === "reset"
      ? "Your password has been reset. Sign in with your new password."
      : "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="flex items-center gap-2.5 text-2xl font-bold text-ink">
        <LogoMark className="h-8 w-8" />
        Sign in to TechBoto
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Admin access only. Sign in with the admin account created in
        the Supabase dashboard — the same account that manages
        products, categories and compatibility rules.
      </p>
      <div className="mt-8">
        <LoginForm
          action={signInAction}
          next={next}
          error={error}
          message={message}
        />
      </div>
    </div>
  );
}
