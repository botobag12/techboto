/**
 * Deploy ONLY the isolated preview Worker, with secrets.
 *
 * Why this exists: a brand-new preview Worker has no secrets, and
 * `vinext-cloudflare deploy` offers no --secrets-file passthrough to
 * the underlying `cf deploy`. This wrapper does exactly what that
 * CLI does internally (Vite build, then `cf deploy --prebuilt`)
 * plus `--secrets-file`, after refusing production Worker names and
 * any secrets file git would track.
 *
 * Owner creates the gitignored secrets file locally (never in chat,
 * never committed) from the existing deployment environment, e.g.
 * .preview-secrets.env containing:
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
 *   SUPABASE_SERVICE_ROLE_KEY=...
 *   SANITY_REVALIDATE_SECRET=...
 * Delete the file after a successful deploy; later preview deploys
 * reuse the secrets already stored on the preview Worker, but
 * re-supplying the same file is harmless.
 *
 * Usage:
 *   set TECHBOTO_PREVIEW_WORKER=techboto-lowwrite-preview
 *   node scripts/deploy-preview.mjs [--secrets-file=.preview-secrets.env] [--skip-build]
 */
import { spawn, spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  missingSecretNames,
  validatePreviewWorkerName,
} from "../src/lib/cloudflare/preview-deploy.js";

const args = process.argv.slice(2);
const argValue = (name) => {
  const hit = args.find((a) => a.startsWith(`${name}=`));
  return hit ? hit.slice(name.length + 1) : null;
};
const secretsFile = argValue("--secrets-file") || ".preview-secrets.env";
const skipBuild = args.includes("--skip-build");

let previewWorker;
try {
  previewWorker = validatePreviewWorkerName(process.env.TECHBOTO_PREVIEW_WORKER);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

// The secrets file must be gitignored, so it can never be committed
// by accident. Values are never printed; only names are checked.
const ignored = spawnSync("git", ["check-ignore", "-q", secretsFile], {
  stdio: "ignore",
});
if (ignored.status !== 0) {
  console.error(
    `${secretsFile} is not gitignored. Refusing to use a secrets file git could track.`,
  );
  process.exit(1);
}
let contents;
try {
  contents = await readFile(secretsFile, "utf8");
} catch {
  console.error(
    `Secrets file ${secretsFile} not found. Create it locally (gitignored) with ` +
      "NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY and " +
      "SANITY_REVALIDATE_SECRET from your existing deployment environment. " +
      "Never paste values in chat.",
  );
  process.exit(1);
}
const missing = missingSecretNames(contents);
contents = null;
if (missing.length) {
  console.error(`Secrets file is missing: ${missing.join(", ")}`);
  process.exit(1);
}

const env = { ...process.env, TECHBOTO_PREVIEW_WORKER: previewWorker };

/** Run a node script, inheriting stdio. */
function run(argv) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, argv, { stdio: "inherit", env });
    child.once("error", reject);
    child.once("close", (code) =>
      code === 0 ? resolve() : reject(new Error(`${argv[0]} exited ${code}`)),
    );
  });
}

try {
  if (!skipBuild) {
    // Preview name must be set during the build too: cloudflare
    // config (Worker name, cache bucket) is evaluated then.
    console.log(`Building for preview Worker ${previewWorker}...`);
    await run([path.resolve("node_modules/vite/bin/vite.js"), "build"]);
  }
  console.log(`Deploying preview Worker ${previewWorker} (production untouched)...`);
  await run([
    path.resolve("node_modules/cf/bin/cf"),
    "deploy",
    "--prebuilt",
    "--secrets-file",
    secretsFile,
  ]);
  console.log(
    "Preview deploy finished. Record the preview URL above, then delete " +
      `${secretsFile}.`,
  );
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
