"use server";

import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { resetPasswordFormSchema } from "@/lib/auth/validation";

/**
 * Set a new password (reset-password flow).
 *
 * The user arrives here with a recovery session — the email link
 * was exchanged for a session by /auth/callback — so updateUser
 * acts on that session. After the password is changed the session
 * is ended and the user signs in fresh with the new password.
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
 * Set the new password, sign out, and go to the sign-in page.
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function resetPasswordAction(_prevState, formData) {
  const parsed = resetPasswordFormSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return {
      ok: false,
      error:
        "Enter a new password of at least 8 characters, and make sure both fields match.",
    };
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

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      ok: false,
      error:
        "That reset link has expired. Request a new reset link and try again.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    return {
      ok: false,
      error:
        "That reset link has expired. Request a new reset link and try again.",
    };
  }

  // End the recovery session: the new password is proven by
  // signing in with it, not by staying signed in on the link.
  await supabase.auth.signOut();

  redirect("/auth/login?message=reset");
}
