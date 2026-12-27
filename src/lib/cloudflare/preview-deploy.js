/**
 * Validation for the isolated preview Worker deploy.
 *
 * A brand-new preview Worker has no secrets yet, and
 * `vinext-cloudflare deploy` has no --secrets-file passthrough, so
 * scripts/deploy-preview.mjs builds with Vite then calls
 * `cf deploy --prebuilt --secrets-file <local file>` directly.
 * These helpers only ever inspect secret NAMES, never values, and
 * refuse anything that could target production.
 */

export const REQUIRED_PREVIEW_SECRETS = [
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "SANITY_REVALIDATE_SECRET",
];

const PRODUCTION_WORKERS = new Set(["techboto-pilot", "techboto-nas"]);

/**
 * @param {string|undefined} name
 * @returns {string} validated preview Worker name
 */
export function validatePreviewWorkerName(name) {
  const value = name?.trim() || "";
  if (
    !value ||
    PRODUCTION_WORKERS.has(value) ||
    !/^[a-z0-9-]+$/.test(value) ||
    !value.includes("preview")
  ) {
    throw new Error(
      "TECHBOTO_PREVIEW_WORKER must be set to a lowercase name containing " +
        '"preview" (e.g. techboto-lowwrite-preview); production Workers are refused.',
    );
  }
  return value;
}

/**
 * Names of required secrets missing or empty in a dotenv-style file.
 * Values are checked for emptiness only and never returned/logged.
 * @param {string} contents
 * @returns {string[]}
 */
export function missingSecretNames(contents) {
  const present = new Set();
  for (const line of contents.split(/\r?\n/)) {
    const match = /^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.+?)\s*$/.exec(line);
    if (match && match[2] && match[2] !== '""' && match[2] !== "''") {
      present.add(match[1]);
    }
  }
  return REQUIRED_PREVIEW_SECRETS.filter((name) => !present.has(name));
}
