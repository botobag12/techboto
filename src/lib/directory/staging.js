/**
 * Staging state machine — the no-auto-publish guarantee in code.
 *
 * Discovery may only create/move candidates among private states.
 * Every transition into a publicly visible state (`basic-approved`,
 * `detailed-published`) requires a named human actor and an explicit
 * approval record; there is deliberately no transition that a cron,
 * adapter, or quality gate can take on its own.
 */

export const STAGING_STATUSES = [
  "discovered",
  "quarantined",
  "basic-candidate",
  "detailed-candidate",
  "basic-approved",
  "detailed-draft",
  "detailed-published",
  "rejected",
  "archived",
];

/** States visible to the public in any form. */
export const PUBLIC_STATUSES = ["basic-approved", "detailed-published"];

const TRANSITIONS = {
  discovered: ["quarantined", "basic-candidate", "detailed-candidate", "rejected"],
  quarantined: ["discovered", "basic-candidate", "detailed-candidate", "rejected"],
  "basic-candidate": ["quarantined", "basic-approved", "detailed-candidate", "rejected"],
  "detailed-candidate": ["quarantined", "basic-approved", "detailed-draft", "rejected"],
  "basic-approved": ["detailed-draft", "archived"],
  "detailed-draft": ["detailed-published", "basic-approved", "archived"],
  "detailed-published": ["archived"],
  rejected: ["discovered"],
  archived: ["discovered"],
};

/** Transitions that always need a human approver. */
const HUMAN_ONLY = new Set([
  "basic-approved",
  "detailed-draft",
  "detailed-published",
  "rejected",
  "archived",
]);

export function canTransition(from, to) {
  return (TRANSITIONS[from] ?? []).includes(to);
}

/**
 * Attempt a transition. Returns { ok, status, error } and never
 * mutates the candidate. `actor` is { type: "human"|"system", id }.
 * A system actor can only move candidates between private states.
 */
export function transitionCandidate(candidate, to, actor, approval = null) {
  const from = candidate?.status ?? "discovered";
  if (!STAGING_STATUSES.includes(to)) {
    return { ok: false, status: from, error: `unknown-status:${to}` };
  }
  if (!canTransition(from, to)) {
    return { ok: false, status: from, error: `illegal-transition:${from}->${to}` };
  }
  if (HUMAN_ONLY.has(to)) {
    if (actor?.type !== "human" || !actor?.id) {
      return { ok: false, status: from, error: "human-actor-required" };
    }
    if (PUBLIC_STATUSES.includes(to)) {
      if (!approval?.approvedBy || approval.approvedBy !== actor.id) {
        return { ok: false, status: from, error: "approval-record-required" };
      }
      if (!approval?.approvedAt || Number.isNaN(Date.parse(approval.approvedAt))) {
        return { ok: false, status: from, error: "approval-timestamp-required" };
      }
    }
  }
  return {
    ok: true,
    status: to,
    error: null,
    audit: {
      from,
      to,
      actorType: actor?.type ?? "system",
      actorId: actor?.id ?? null,
      approvedBy: approval?.approvedBy ?? null,
      approvedAt: approval?.approvedAt ?? null,
    },
  };
}

/** Tier + indexability derived from status; basic is never indexable. */
export function listingVisibility(status) {
  switch (status) {
    case "basic-approved":
      return { tier: "basic", public: true, indexable: false, inSitemap: false };
    case "detailed-published":
      return { tier: "detailed", public: true, indexable: true, inSitemap: true };
    default:
      return { tier: "staging", public: false, indexable: false, inSitemap: false };
  }
}
