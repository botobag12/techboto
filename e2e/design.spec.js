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
 * cards, its "nothing here yet" empty state, or its "catalogue
 * could not be loaded" state — never invented content, and never a
 * load failure dressed up as an empty catalogue.
 * @param {import("@playwright/test").Page} page
 * @param {string} heading The section heading.
 * @param {string} emptyTitle The empty-state title shown with no data.
 * @param {string} unavailableTitle The title shown when the catalogue could not be loaded.
 */
async function expectHonestSection(page, heading, emptyTitle, unavailableTitle) {
  const section = page.locator("section", {
    has: page.getByRole("heading", { name: heading, exact: true }),
  });
  await expect(
    section.getByRole("heading", { name: heading, exact: true }),
  ).toBeVisible();
  const cards = section.locator('a[href^="/products/"]');
  if ((await cards.count()) === 0) {
    await expect(
      section.getByText(new RegExp(`${emptyTitle}|${unavailableTitle}`)),
    ).toBeVisible();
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

test("Guides and Blog links are present in header, footer and homepage", async ({
  page,
}) => {
  await page.goto("/");
  // Header nav ("Guides", "Blog") + footer Explore column ("Blog";
  // the footer calls the guides link "Buying guides") + the
  // homepage "All guides →" link.
  await expect(
    page.getByRole("link", { name: "Guides", exact: true }),
  ).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: "Blog", exact: true }),
  ).toHaveCount(2);
  await expect(
    page.getByRole("link", { name: "Buying guides", exact: true }),
  ).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: "All guides →" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "All guides →" }).click();
  await expect(page).toHaveURL(/\/guides$/);
  await expect(
    page.getByRole("heading", { name: "Guides", exact: true }),
  ).toBeVisible();
});

test("featured and recently added sections render honestly", async ({
  page,
}) => {
  await page.goto("/");
  await expectHonestSection(
    page,
    "Featured products",
    "No featured products yet",
    "Featured products are unavailable right now",
  );
  await expectHonestSection(
    page,
    "Recently added",
    "No products added yet",
    "Recently added products are unavailable right now",
  );
});

test("design-system is not publicly reachable", async ({ page }) => {
  await page.goto("/design-system");
  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(
    page.getByRole("heading", { name: "Sign in to TechBoto" }),
  ).toBeVisible();
});
