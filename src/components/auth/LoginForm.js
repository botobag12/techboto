"use client";

import { useActionState } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";

/**
 * Sign-in form (Phase 4, slice 3 — admin access).
 *
 * Email + password, submitted to the signInAction Server Action
 * (passed in as a prop so this client component stays free of
 * server imports). The `next` target travels as a hidden field
 * and is validated server-side before any redirect.
 * @param {object} props
 * @param {(state: object, formData: FormData) => Promise<object>} props.action - The
 *   sign-in Server Action.
 * @param {string} props.next - The post-sign-in target (already
 *   validated by the page).
 * @param {string} [props.error] - An error message from the query
 *   string (e.g. an expired sign-in link), shown above the form.
 * @param {string} [props.message] - A success message from the
 *   query string (e.g. after a password reset), shown above the
 *   form.
 * @returns {import("react").ReactElement}
 */
export default function LoginForm({ action, next, error, message }) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });

  return (
    <form action={formAction} className="max-w-md space-y-5">
      <input type="hidden" name="next" value={next} />
      {message ? (
        <p
          role="status"
          className="rounded-md border border-status-compatible bg-status-compatibleSoft px-3 py-2 text-sm text-status-compatible"
        >
          {message}
        </p>
      ) : null}
      {error || state?.error ? (
        <p
          role="alert"
          className="rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible"
        >
          {state?.error ?? error}
        </p>
      ) : null}
      <div>
        <label
          htmlFor="login-email"
          className="mb-1 block text-sm font-medium text-ink"
        >
          Email address
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
        />
      </div>
      <div>
        <label
          htmlFor="login-password"
          className="mb-1 block text-sm font-medium text-ink"
        >
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
        />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Signing in…" : "Sign in"}
      </Button>
      <p className="text-sm text-muted">
        <Link
          href="/auth/forgot-password"
          className="font-medium text-brand hover:underline"
        >
          Forgot password?
        </Link>
      </p>
    </form>
  );
}
