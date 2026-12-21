/**
 * Publish gate (DATABASE_SCHEMA.md §2.8).
 *
 * A product may only be published when all three legs hold:
 *   1. verification_status is 'verified';
 *   2. it has at least one product_sources row;
 *   3. its primary image (if any) has commercial_use_allowed = true
 *      — unless an explicit override with a recorded reason is
 *      supplied, which is audit-logged by the caller;
 *   4. its primary image is not AI-generated (an AI illustration is
 *      never a product photograph — editorial policy; the licence
 *      override does not bypass this leg);
 *   5. a required attribution actually has attribution text to show.
 *
 * This is a pure function over already-loaded rows, so the gate is
 * unit-tested without a database (tests/publish-gate.test.js) and
 * the Route Handler / Server Action that publishes is a thin
 * wrapper around it. The database has no CHECK for this rule on
 * purpose: licensing is a human judgement and drafts may legitimately
 * sit unpublished with an unlicensed image — the gate fires only at
 * the one moment it matters, publication.
 */

export const PUBLISH_GATE_FAILURES = {
  NOT_VERIFIED:
    "Product must be verified before it can be published.",
  NO_SOURCES:
    "Product needs at least one recorded source before it can be published.",
  IMAGE_NOT_LICENSED:
    "The primary image is not confirmed for commercial use. Add licence evidence, or publish with an explicit override and a recorded reason.",
  OVERRIDE_WITHOUT_REASON:
    "A licence override needs a recorded reason.",
  AI_PRIMARY_IMAGE:
    "The primary image is AI-generated. An illustrative image can never be the product photograph — replace it with a licensed product photo or remove the primary image.",
  ATTRIBUTION_TEXT_MISSING:
    "The primary image requires attribution but has no attribution text to display.",
};

/**
 * @typedef {object} PublishGateInput
 * @property {object} product - The products row (verification_status
 *   and primary_media_id are the fields read).
 * @property {number} sourceCount - How many product_sources rows the
 *   product has.
 * @property {object|null} primaryMedia - The product_media row for
 *   products.primary_media_id, or null when the product has no
 *   primary image.
 * @property {boolean} [licenceOverride] - True when the admin
 *   explicitly overrides the image-licence leg.
 * @property {string} [licenceOverrideReason] - The recorded reason
 *   for the override; required when licenceOverride is true.
 */

/**
 * Check the publish gate for one product.
 * @param {PublishGateInput} input
 * @returns {{ allowed: boolean, failures: string[] }} allowed is true
 *   only when every leg holds; failures lists the human-readable
 *   reasons otherwise.
 */
export function checkPublishGate({
  product,
  sourceCount,
  primaryMedia,
  licenceOverride = false,
  licenceOverrideReason = "",
}) {
  const failures = [];

  if (product?.verification_status !== "verified") {
    failures.push(PUBLISH_GATE_FAILURES.NOT_VERIFIED);
  }

  if (!sourceCount || sourceCount < 1) {
    failures.push(PUBLISH_GATE_FAILURES.NO_SOURCES);
  }

  // The image leg applies only when a primary image exists. NULL
  // commercial_use_allowed never means yes (schema §2.8).
  const imageLicensed = primaryMedia
    ? primaryMedia.commercial_use_allowed === true
    : true;
  if (!imageLicensed) {
    if (licenceOverride) {
      if (!licenceOverrideReason || !licenceOverrideReason.trim()) {
        failures.push(PUBLISH_GATE_FAILURES.OVERRIDE_WITHOUT_REASON);
      }
    } else {
      failures.push(PUBLISH_GATE_FAILURES.IMAGE_NOT_LICENSED);
    }
  }

  if (primaryMedia?.is_ai_generated) {
    failures.push(PUBLISH_GATE_FAILURES.AI_PRIMARY_IMAGE);
  }
  if (
    primaryMedia?.attribution_required &&
    !(primaryMedia.attribution_text || "").trim()
  ) {
    failures.push(PUBLISH_GATE_FAILURES.ATTRIBUTION_TEXT_MISSING);
  }

  return { allowed: failures.length === 0, failures };
}
