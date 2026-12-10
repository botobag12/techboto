"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { adminIssueResolveSchema } from "@/lib/admin/validation";
import { setAdminIssueStatus } from "@/lib/admin/issues";

/**
 * Admin reported-issue Server Actions (Phase 4, slice 2).
 *
 * One action: move an issue to investigating, resolved or
 * rejected, with a resolution note (required for resolved and
 * rejected). Resolved and rejected are terminal — a closed issue
 * cannot be reopened. Every resolution writes an explicit
 * app-level audit row (see src/lib/admin/issues.js).
 * @typedef {object} ActionState
 * @property {boolean} ok
 * @property {string} [error]
 */

/**
 * @param {string} issueId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function setIssueStatusAction(issueId, _prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminIssueResolveSchema.safeParse(
    Object.fromEntries(formData.entries()),
  );
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await setAdminIssueStatus(
    getSupabaseAdminClient(),
    user.id,
    issueId,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/issues");
  revalidatePath(`/admin/issues/${issueId}`);
  revalidatePath("/admin");
  return { ok: true };
}
