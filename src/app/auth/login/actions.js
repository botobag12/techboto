"use server";

import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { loginFormSchema } from "@/lib/auth/validation";
import { resolvePostLoginRedirect } from "@/lib/auth/redirects";
import { logAdminAction } from "@/lib/admin/audit";

/**
 * Sign-in Server Action (Phase 4, slice 3 — admin access).
 *
 * Email + password via Supabase Auth. The session is set by the
 * server client (cookies are writable from a Server Action), then
 * the user is sent to the validated `next` target. The admin guard
 * in the admin layout still decides who may enter /admin — a
 * signed-in non-admin is redirected home there — so this action is
 * role-agnostic: Phase 8 user accounts sign in through the same
 * page. The error message never says whether the email or the
 * password was wrong.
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
 * Sign in and go to the requested page.
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function signInAction(_prevState, formData) {
  const parsed = loginFormSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Enter a valid email address and password." };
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
          "Sign-in is not configured on this site yet. Set the Supabase values in .env.local.",
      };
    }
    throw error;
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error || !data.user) {
    return { ok: false, error: "Email or password is incorrect." };
  }

  // Record the sign-in in the audit log. Best-effort on purpose:
  // the session is already established, and a failing audit write
  // must not lock the owner out of their own dashboard.
  try {
    await logAdminAction(getSupabaseAdminClient(), {
      actorId: data.user.id,
      action: "login",
      tableName: "user_accounts",
      recordId: data.user.id,
    });
  } catch (auditError) {
    console.error("sign-in audit row failed:", auditError);
  }

  redirect(resolvePostLoginRedirect(parsed.data.next));
}
