import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersResponseStoreSelfContainedConfig } from "@vinext/cloudflare/cache/config";

// Separate Worker per category website, selected at build/deploy time.
// Default remains Smart Home (techboto-pilot). NAS preview deploy sets
// NEXT_PUBLIC_TECHBOTO_SITE=nas-storage and TECHBOTO_SITE=nas-storage,
// which selects techboto-nas and its own response-store cache bucket.
const siteKey =
  process.env.NEXT_PUBLIC_TECHBOTO_SITE || process.env.TECHBOTO_SITE;
const isNas = siteKey === "nas-storage";
const workerName = isNas ? "techboto-nas" : "techboto-pilot";
const cacheBucket = isNas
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
    },
  }),
});
