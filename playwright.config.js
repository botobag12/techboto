import { defineConfig } from "@playwright/test";

/**
 * Playwright smoke tests for the public pages.
 *
 * Runs against the dev server (started automatically, or reused
 * when one is already running). These are smoke tests, not full
 * end-to-end coverage: they check that the pages render and that
 * the auth guards redirect as expected. Anything needing a real
 * Supabase session or email delivery is verified manually — see
 * the manual test notes in IMPLEMENTATION_PROGRESS.md.
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 60 * 1000,
  expect: { timeout: 15 * 1000 },
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3000",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120 * 1000,
  },
});
