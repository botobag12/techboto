"use server";

import { headers } from "next/headers";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { forgotPasswordFormSchema } from "@/lib/auth/validation";
import { getRequestOrigin } from "@/lib/auth/origin";

/**
 * Password-reset request (forgot-password flow).
 *
 * Sends the Supabase recovery email for the given address. The
 * reply is the same whether or not the address is registered — the
 * page always says to check the inbox — so the action never reveals
 * whether an email belongs to an account. Supabase sends the email
 * with its built-in service; no SMTP is configured in code.
 * @typedef {object} ActionState
 * @property {boolean} ok
 * @property {string} [error]
 */

/**
 * @param {FormData} formData
 * @returns {object} The form fields as a plain object.
 */
function formObject(formData) {
  return Object.fromEntries(formData.entries());
}

/**
 * Request a password-reset email for the submitted address.
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>} Always `{ ok: true }` on a
 *   well-formed request, even when the address has no account.
 */
export async function requestPasswordResetAction(_prevState, formData) {
  const parsed = forgotPasswordFormSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Enter a valid email address." };
  }

  let supabase;
  try {
    supabase = await getSupabaseServerClient();
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("not configured")
    ) {
      return {
        ok: false,
        error:
          "Password reset is not configured on this site yet. Set the Supabase values in .env.local.",
      };
    }
    throw error;
  }

  // The reset link must return to the site the user is on — the
  // callback exchanges the code for a session and sends the user
  // to the reset form.
  const origin = getRequestOrigin(await headers());
  if (!origin) {
    return {
      ok: false,
      error: "Password reset is not available right now. Try again later.",
    };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${origin}/auth/callback?next=/auth/reset-password`,
    },
  );
  if (error) {
    // Deliberate: the reply stays identical whether the address is
    // registered, unknown, or rate-limited, so nothing here can be
    // used to probe for accounts. The failure is logged server-side
    // for diagnosis.
    console.error("password reset email failed:", error.message);
  }

  return { ok: true };
}
