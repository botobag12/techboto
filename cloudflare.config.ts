import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersResponseStoreSelfContainedConfig } from "@vinext/cloudflare/cache/config";

// Separate Worker per category website, selected at build/deploy time.
// Default remains Smart Home (techboto-pilot). NAS preview deploy sets
// NEXT_PUBLIC_TECHBOTO_SITE=nas-storage and TECHBOTO_SITE=nas-storage,
// which selects techboto-nas and its own response-store cache bucket.
const siteKey =
  process.env.NEXT_PUBLIC_TECHBOTO_SITE || process.env.TECHBOTO_SITE;
const isNas = siteKey === "nas-storage";
// Preview safety: TECHBOTO_PREVIEW_WORKER=<name> deploys to a clearly
// separate non-production Worker (own response-store bucket) so a
// preview can never overwrite techboto-pilot/techboto-nas. Unset =
// production names unchanged. Preview names must contain "preview".
const previewWorker = process.env.TECHBOTO_PREVIEW_WORKER?.trim();
if (
  previewWorker &&
  (!/^[a-z0-9-]+$/.test(previewWorker) || !previewWorker.includes("preview"))
) {
  throw new Error(
    'TECHBOTO_PREVIEW_WORKER must be lowercase letters/digits/hyphens and contain "preview"',
  );
}
const workerName =
  previewWorker || (isNas ? "techboto-nas" : "techboto-pilot");
const cacheBucket = previewWorker
  ? `${previewWorker}-response-store-cache-bodies`
  : isNas
    ? "techboto-nas-response-store-cache-bodies"
    : "techboto-pilot-response-store-cache-bodies";

const cache = await createWorkersResponseStoreSelfContainedConfig({
  worker: workerName,
  bucket: cacheBucket,
});

export default defineConfig({
  worker: defineWorker({
    ...cache,
    name: workerName,
    entrypoint: "./src/cloudflare-worker.js",
    compatibilityDate: "2026-12-23",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ...cache.env,
      ASSETS: bindings.assets(),
      NEXT_PUBLIC_TECHBOTO_SITE: bindings.text(isNas ? "nas-storage" : "smart-home"),
      TECHBOTO_SITE: bindings.text(isNas ? "nas-storage" : "smart-home"),
      NEXT_PUBLIC_SUPABASE_URL: bindings.text(
        "https://idbwlliiqnodtncugobg.supabase.co",
      ),
      NEXT_PUBLIC_SUPABASE_ANON_KEY: bindings.secret(),
      SUPABASE_SERVICE_ROLE_KEY: bindings.secret(),
      NEXT_PUBLIC_SANITY_PROJECT_ID: bindings.text("k9hdnqf8"),
      NEXT_PUBLIC_SANITY_DATASET: bindings.text("production"),
      NEXT_PUBLIC_SANITY_API_VERSION: bindings.text("2025-01-01"),
      SANITY_REVALIDATE_SECRET: bindings.secret(),
      DIRECTORY_DISCOVERY_SOURCES: bindings.text(""),
      // Static-first kill switch / version, set at deploy time.
      // Defaults: enabled, unversioned asset tree.
      TECHBOTO_STATIC_FIRST: bindings.text(
        process.env.TECHBOTO_STATIC_FIRST === "0" ? "0" : "1",
      ),
      TECHBOTO_STATIC_VERSION: bindings.text(
        process.env.TECHBOTO_STATIC_VERSION?.trim() || "",
      ),
    },
  }),
});
