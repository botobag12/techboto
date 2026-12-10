// Smoke tests for the design pass (2026-12-10): hero copy, Guides
// link hidden until /guides exists, /design-system admin-gated, and
// the homepage product sections rendering honest content.
//
// The product sections read live data: on a configured machine they
// show real product cards; in the sandbox (no Supabase keys) they
// show honest empty states. The tests accept either — what they
// refuse is invented content, so a section must contain real cards
// or its empty state, never anything else.
//
// Run with: npm run test:e2e

import { test, expect } from "@playwright/test";

/**
 * Assert a homepage section renders honestly: either real product
 * cards or its empty state — never invented content.
 * @param {import("@playwright/test").Page} page
 * @param {string} heading The section heading.
 * @param {string} emptyTitle The empty-state title shown with no data.
 */
async function expectHonestSection(page, heading, emptyTitle) {
  const section = page.locator("section", {
    has: page.getByRole("heading", { name: heading, exact: true }),
  });
  await expect(
    section.getByRole("heading", { name: heading, exact: true }),
  ).toBeVisible();
  const cards = section.locator('a[href^="/products/"]');
  if ((await cards.count()) === 0) {
    await expect(section.getByText(emptyTitle)).toBeVisible();
  }
}

test("hero uses the new H1 and tagline", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: "Find the Right Technology. Understand Every Detail.",
    }),
  ).toBeVisible();
  await expect(
    page.getByText("Discover. Compare. Check Compatibility.", {
      exact: true,
    }),
  ).toBeVisible();
});

test("Guides link is absent from header, footer and homepage", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Guides", exact: true }),
  ).toHaveCount(0);
});

test("featured and recently added sections render honestly", async ({
  page,
}) => {
  await page.goto("/");
  await expectHonestSection(page, "Featured products", "No featured products yet");
  await expectHonestSection(page, "Recently added", "No products added yet");
});

test("popular comparisons stays an honest empty state", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Popular comparisons", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("No popular comparisons yet")).toBeVisible();
});

test("design-system is not publicly reachable", async ({ page }) => {
  await page.goto("/design-system");
  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(
    page.getByRole("heading", { name: "Sign in to TechBoto" }),
  ).toBeVisible();
});
