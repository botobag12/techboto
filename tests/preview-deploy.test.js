import test from "node:test";
import assert from "node:assert/strict";
import {
  missingSecretNames,
  validatePreviewWorkerName,
} from "../src/lib/cloudflare/preview-deploy.js";

test("preview deploy refuses production and non-preview Worker names", () => {
  assert.equal(
    validatePreviewWorkerName("techboto-lowwrite-preview"),
    "techboto-lowwrite-preview",
  );
  for (const bad of [undefined, "", "techboto-pilot", "techboto-nas", "staging", "Preview-1"]) {
    assert.throws(() => validatePreviewWorkerName(bad), /preview/);
  }
});

test("secrets file check reports missing names only", () => {
  const full = [
    "NEXT_PUBLIC_SUPABASE_ANON_KEY=anon-value",
    "SUPABASE_SERVICE_ROLE_KEY=service-value",
    "SANITY_REVALIDATE_SECRET=hook-value",
  ].join("\n");
  assert.deepEqual(missingSecretNames(full), []);
  assert.deepEqual(missingSecretNames("NEXT_PUBLIC_SUPABASE_ANON_KEY=x\n"), [
    "SUPABASE_SERVICE_ROLE_KEY",
    "SANITY_REVALIDATE_SECRET",
  ]);
  assert.deepEqual(missingSecretNames("SUPABASE_SERVICE_ROLE_KEY=\n"), [
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "SANITY_REVALIDATE_SECRET",
  ]);
});
