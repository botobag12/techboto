"use server";

import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { logAdminAction } from "@/lib/admin/audit";

/**
 * Sign-out Server Action (Phase 4, slice 3 — admin access).
 *
 * Ends the session and sends the user to the sign-in page. The
 * audit row is best-effort (the session is already ended either
 * way) and the action never throws when Supabase is unconfigured
 * — signing out of a site with no session must still land on the
 * sign-in page, not a crash page.
 * @returns {Promise<never>} Never returns (redirect).
 */
export async function signOutAction() {
  let userId = null;
  try {
    const supabase = await getSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id ?? null;
    await supabase.auth.signOut();
  } catch {
    // No session or no Supabase configuration: still redirect to
    // sign-in below.
  }

  if (userId) {
    try {
      await logAdminAction(getSupabaseAdminClient(), {
        actorId: userId,
        action: "logout",
        tableName: "user_accounts",
        recordId: userId,
      });
    } catch (auditError) {
      console.error("sign-out audit row failed:", auditError);
    }
  }

  redirect("/auth/login");
}
