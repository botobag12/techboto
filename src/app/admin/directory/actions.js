"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  approveBasicCandidate,
  archiveBasicListing,
  directoryDecisionSchema,
  directoryGraduationSchema,
  markDetailedDraft,
  recordGraduation,
  setCandidateReviewStatus,
} from "@/lib/admin/directory";

/**
 * Admin directory Server Actions — human approval only.
 *
 * Every action re-runs requireAdmin() (the layout check alone is
 * never trusted for a mutation), writes through the service-role
 * client, and the library function records an explicit audit row.
 * No action here publishes a detailed profile, writes to Sanity,
 * or touches brands/products: approving a basic listing makes a
 * source-labelled noindex page; graduation research only queues
 * work; recording graduation only notes that a human already
 * published the detailed profile elsewhere. There is no
 * auto-publish path.
 *
 * Results return via redirect with a notice/error query param so
 * the plain HTML forms on /admin/directory need no client JS.
 */

/**
 * Revalidate and redirect back with a notice or error.
 * @param {{ok: boolean, error?: string}} result
 * @param {string} [successMessage]
 */
function back(result, successMessage) {
  revalidatePath("/admin/directory");
  revalidatePath("/admin");
  if (result.ok) {
    redirect(`/admin/directory?notice=${encodeURIComponent(successMessage)}`);
  }
  redirect(
    `/admin/directory?error=${encodeURIComponent(result.error ?? "Something went wrong.")}`,
  );
}

/**
 * Parse the shared review-note field.
 * @param {FormData} formData
 * @returns {string|null} Null when invalid.
 */
function parseNote(formData) {
  const parsed = directoryDecisionSchema.safeParse(
    Object.fromEntries(formData.entries()),
  );
  return parsed.success ? parsed.data.note : null;
}

/**
 * Approve a basic-candidate as a noindex basic listing.
 * @param {string} candidateId
 * @param {FormData} formData
 */
export async function approveBasicAction(candidateId, formData) {
  const { user } = await requireAdmin();
  const note = parseNote(formData);
  if (note === null) {
    back({ ok: false, error: "Please check the form — the note is too long." });
  }
  const result = await approveBasicCandidate(
    getSupabaseAdminClient(),
    user.id,
    candidateId,
    { note },
  );
  back(result, "Basic listing approved (source-labelled, noindex, out of sitemap).");
}

/**
 * Quarantine a staging candidate for a closer look.
 * @param {string} candidateId
 * @param {FormData} formData
 */
export async function quarantineCandidateAction(candidateId, formData) {
  const { user } = await requireAdmin();
  const note = parseNote(formData);
  if (note === null) {
    back({ ok: false, error: "Please check the form — the note is too long." });
  }
  const result = await setCandidateReviewStatus(
    getSupabaseAdminClient(),
    user.id,
    candidateId,
    { status: "quarantined", note },
  );
  back(result, "Candidate quarantined.");
}

/**
 * Reject a staging candidate (note required).
 * @param {string} candidateId
 * @param {FormData} formData
 */
export async function rejectCandidateAction(candidateId, formData) {
  const { user } = await requireAdmin();
  const note = parseNote(formData);
  if (note === null) {
    back({ ok: false, error: "Please check the form — the note is too long." });
  }
  const result = await setCandidateReviewStatus(
    getSupabaseAdminClient(),
    user.id,
    candidateId,
    { status: "rejected", note },
  );
  back(result, "Candidate rejected.");
}

/**
 * Queue a candidate for graduation research (detailed-draft).
 * Research only — nothing is published by this action.
 * @param {string} candidateId
 * @param {FormData} formData
 */
export async function markDetailedDraftAction(candidateId, formData) {
  const { user } = await requireAdmin();
  const note = parseNote(formData);
  if (note === null) {
    back({ ok: false, error: "Please check the form — the note is too long." });
  }
  const result = await markDetailedDraft(
    getSupabaseAdminClient(),
    user.id,
    candidateId,
    { note },
  );
  back(
    result,
    "Queued for graduation research. Publish the detailed profile " +
      "in Sanity and verify the catalogue entry before recording graduation.",
  );
}

/**
 * Archive (take down) a basic listing.
 * @param {string} listingId
 * @param {FormData} formData
 */
export async function archiveBasicAction(listingId, formData) {
  const { user } = await requireAdmin();
  const note = parseNote(formData);
  if (note === null) {
    back({ ok: false, error: "Please check the form — the note is too long." });
  }
  const result = await archiveBasicListing(
    getSupabaseAdminClient(),
    user.id,
    listingId,
    { note },
  );
  back(result, "Basic listing archived.");
}

/**
 * Record graduation after a human published the detailed profile
 * in Sanity + the verified catalogue. Publishes nothing itself.
 * @param {string} listingId
 * @param {FormData} formData
 */
export async function recordGraduationAction(listingId, formData) {
  const { user } = await requireAdmin();
  const parsed = directoryGraduationSchema.safeParse(
    Object.fromEntries(formData.entries()),
  );
  if (!parsed.success) {
    back({
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Please check the graduation form.",
    });
  }
  const result = await recordGraduation(
    getSupabaseAdminClient(),
    user.id,
    listingId,
    {
      graduatedToSlug: parsed.data.graduated_to_slug,
      confirmedDetailedPublished:
        parsed.data.confirmed_detailed_published === "on",
      note: parsed.data.note,
    },
  );
  back(result, "Graduation recorded; the detailed profile is now canonical.");
}
