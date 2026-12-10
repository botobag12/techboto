import { defineConfig } from "@playwright/test";

// Mock-data Playwright config — runs the compatibility-modal spec
// against the mock Supabase server (e2e/mock-supabase.mjs) so the
// modal can be tested end to end with real data in the sandbox,
// which has no Supabase keys. The default config keeps the honest
// no-data behaviour; this config is only for specs that need live
// data. Tests detect it via process.env.E2E_MOCK_DATA.
//
// Run with: npm run test:e2e:mock
process.env.E2E_MOCK_DATA = "1";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/compatibility-modal.spec.js",
  timeout: 60 * 1000,
  expect: { timeout: 15 * 1000 },
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3000",
  },
  webServer: {
    command: "sh e2e/run-mock-dev.sh",
    url: "http://localhost:3000",
    reuseExistingServer: false,
    timeout: 120 * 1000,
  },
});
