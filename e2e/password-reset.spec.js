// Smoke tests for the forgot-password / reset-password flow.
//
// These check the pages render and the guards redirect — the
// parts that do not need a live Supabase session or email
// delivery. The full recovery path (request a link, open it, set
// a new password, sign in with it) is verified manually against a
// configured Supabase project; see the manual test notes in
// IMPLEMENTATION_PROGRESS.md.
//
// Note: without Supabase keys configured (e.g. this sandbox) the
// reset page bounces to /auth/login?error=callback; on a
// configured machine with no session it bounces with
// ?error=reset. Either way it lands on the sign-in page, which is
// what this test asserts.
//
// Run with: npm run test:e2e

import { test, expect } from "@playwright/test";

test("forgot-password page renders the email form", async ({ page }) => {
  await page.goto("/auth/forgot-password");
  await expect(
    page.getByRole("heading", { name: "Forgot your password?" }),
  ).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Send reset link" }),
  ).toBeVisible();
});

test("reset-password page without a session bounces to sign-in", async ({
  page,
}) => {
  await page.goto("/auth/reset-password");
  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(
    page.getByRole("heading", { name: "Sign in to TechBoto" }),
  ).toBeVisible();
});

test("login page shows the Forgot password? link", async ({ page }) => {
  await page.goto("/auth/login");
  const link = page.getByRole("link", { name: "Forgot password?" });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", "/auth/forgot-password");
});
