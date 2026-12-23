import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersResponseStoreSelfContainedConfig } from "@vinext/cloudflare/cache/config";

const cache = await createWorkersResponseStoreSelfContainedConfig({
  worker: "techboto-pilot",
  bucket: "techboto-pilot-response-store-cache-bodies",
});

export default defineConfig({
  worker: defineWorker({
    ...cache,
    name: "techboto-pilot",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-23",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ...cache.env,
      ASSETS: bindings.assets(),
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
