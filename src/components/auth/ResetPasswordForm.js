"use client";

import { useActionState } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";

/**
 * Reset-password form.
 *
 * New password, typed twice, submitted to the resetPasswordAction
 * Server Action (passed in as a prop so this client component
 * stays free of server imports). The recovery session was already
 * checked by the page — this form only collects the password.
 * @param {object} props
 * @param {(state: object, formData: FormData) => Promise<object>} props.action - The
 *   password-reset Server Action.
 * @returns {import("react").ReactElement}
 */
export default function ResetPasswordForm({ action }) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });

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
          htmlFor="reset-password"
          className="mb-1 block text-sm font-medium text-ink"
        >
          New password
        </label>
        <input
          id="reset-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
        />
        <p className="mt-1 text-xs text-muted">
          At least 8 characters.
        </p>
      </div>
      <div>
        <label
          htmlFor="reset-confirm-password"
          className="mb-1 block text-sm font-medium text-ink"
        >
          Confirm new password
        </label>
        <input
          id="reset-confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
        />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : "Save new password"}
      </Button>
      <p className="text-sm text-muted">
        Link expired?{" "}
        <Link
          href="/auth/forgot-password"
          className="font-medium text-brand hover:underline"
        >
          Request a new reset link
        </Link>
      </p>
    </form>
  );
}
