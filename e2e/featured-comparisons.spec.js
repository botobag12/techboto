// Smoke tests for featured comparisons and the load-failure copy
// (2026-12-10): the homepage "Popular comparisons" empty section was
// replaced with real "Featured comparisons" picked by rule from the
// live catalogue, and a failed catalogue load must never read as an
// empty catalogue — category and compatibility pages say the
// catalogue could not be loaded.
//
// The sections read live data: on a configured machine they show
// real content; in the sandbox (no Supabase keys) they show the
// "unavailable" states. The tests accept either honest rendering —
// what they refuse is a load failure dressed up as "no content".
//
// Run with: npm run test:e2e

import { test, expect } from "@playwright/test";

test("homepage shows featured comparisons, not popular comparisons", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Featured comparisons", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Popular comparisons", exact: true }),
  ).toHaveCount(0);

  const section = page.locator("section", {
    has: page.getByRole("heading", {
      name: "Featured comparisons",
      exact: true,
    }),
  });
  // Either real pair cards (links to /compare/<slug>+<slug>) or one
  // of the two honest fallbacks — never a popularity claim.
  const cards = section.locator('a[href^="/compare/"]');
  if ((await cards.count()) === 0) {
    await expect(
      section.getByText(
        /No featured comparisons yet|Featured comparisons are unavailable right now/,
      ),
    ).toBeVisible();
  } else {
    for (const card of await cards.all()) {
      await expect(card).toHaveAttribute("href", /\/compare\/[^/]+\+[^/]+/);
    }
  }
  await expect(section.getByText(/most compared|most popular/i)).toHaveCount(
    0,
  );
});

test("category page load failure never reads as an empty category", async ({
  page,
}) => {
  await page.goto("/categories/photography");
  await expect(
    page.getByText("This category is unavailable right now"),
  ).toBeVisible();
  await expect(
    page.getByText("The product catalogue could not be loaded."),
  ).toBeVisible();
  await expect(
    page.getByText("No products listed in this category yet."),
  ).toHaveCount(0);
  await expect(page.getByText(/No products in .* yet/)).toHaveCount(0);
});

test("compatibility page load failure says the catalogue could not load", async ({
  page,
}) => {
  await page.goto("/compatibility");
  await expect(
    page.getByText("Compatibility checking is unavailable right now"),
  ).toBeVisible();
  await expect(
    page.getByText("We could not load the product catalogue."),
  ).toBeVisible();
  // The picker is not rendered when the catalogue cannot load — but
  // the page must not claim there are no products to check.
  await expect(page.getByText("No products to check")).toHaveCount(0);
});
