"use client";

import { useActionState } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";

/**
 * Forgot-password form.
 *
 * Email only, submitted to the requestPasswordResetAction Server
 * Action (passed in as a prop so this client component stays free
 * of server imports). On success the same message is shown whether
 * or not the address is registered — the form never reveals
 * whether an email belongs to an account.
 * @param {object} props
 * @param {(state: object, formData: FormData) => Promise<object>} props.action - The
 *   password-reset request Server Action.
 * @returns {import("react").ReactElement}
 */
export default function ForgotPasswordForm({ action }) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });

  if (state?.ok) {
    return (
      <div className="max-w-md space-y-5">
        <p
          role="status"
          className="rounded-md border border-status-compatible bg-status-compatibleSoft px-3 py-2 text-sm text-status-compatible"
        >
          If an account with that email exists, we&apos;ve sent a
          password reset link. Check your inbox.
        </p>
        <p className="text-sm text-muted">
          <Link
            href="/auth/login"
            className="font-medium text-brand hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="max-w-md space-y-5">
      {state?.error ? (
        <p
          role="alert"
          className="rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible"
        >
          {state.error}
        </p>
      ) : null}
      <div>
        <label
          htmlFor="forgot-email"
          className="mb-1 block text-sm font-medium text-ink"
        >
          Email address
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
        />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Sending…" : "Send reset link"}
      </Button>
      <p className="text-sm text-muted">
        <Link
          href="/auth/login"
          className="font-medium text-brand hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
