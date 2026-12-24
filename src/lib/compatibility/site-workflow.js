import { SITE } from "../site-config.js";
import {
  featureRequirementLabel as smartFeatureRequirementLabel,
  getSmartHomeWorkflow,
  missingCompatibilityAnswers as missingSmartAnswers,
} from "./smart-home.js";
import {
  getNasStorageWorkflow,
  missingNasCompatibilityAnswers,
} from "./nas-storage.js";

/** Workflow for the selected TechBoto site and product type. */
export function getSiteWorkflow(productTypeSlug, siteKey = SITE.key) {
  return siteKey === "nas-storage"
    ? getNasStorageWorkflow(productTypeSlug)
    : getSmartHomeWorkflow(productTypeSlug);
}

/** Missing required answers under the selected site's rules. */
export function missingSiteCompatibilityAnswers(workflow, answers = {}, siteKey = SITE.key) {
  return siteKey === "nas-storage" || workflow?.categorySlug === "nas-storage"
    ? missingNasCompatibilityAnswers(workflow, answers)
    : missingSmartAnswers(workflow, answers);
}

/** Mandatory/preference label for a result feature. */
export function siteFeatureRequirementLabel(feature, answersUsed = []) {
  if (SITE.key === "nas-storage") {
    return feature.isMandatory ? "Mandatory" : "Preference / optional";
  }
  return smartFeatureRequirementLabel(feature, answersUsed);
}
