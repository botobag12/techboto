// Smoke tests for the blog + guides frontend (Phase 7): /blog and
// /guides listings, article/guide pages, and the nav links.
//
// The sandbox has no Sanity content (no project configured), so the
// listings show their honest "unavailable" state there and unknown
// slugs 404. On a configured machine with published drafts they show
// real cards instead. The tests accept either honest state — what
// they refuse is invented content or a 500.
//
// Run with: npm run test:e2e

import { test, expect } from "@playwright/test";

test("/blog renders with an honest empty or unavailable state", async ({
  page,
}) => {
  await page.goto("/blog");
  await expect(
    page.getByRole("heading", { name: "Blog", exact: true }),
  ).toBeVisible();
  // Category filter tabs are always present.
  const filterNav = page.getByRole("navigation", {
    name: "Filter by category",
  });
  await expect(
    filterNav.getByRole("link", { name: "All articles" }),
  ).toBeVisible();
  await expect(
    filterNav.getByRole("link", { name: "Buying guides" }),
  ).toBeVisible();
  await expect(
    filterNav.getByRole("link", { name: "Explained" }),
  ).toBeVisible();
  await expect(
    filterNav.getByRole("link", { name: "Compatibility" }),
  ).toBeVisible();
  // Either real article cards, the "nothing yet" state, or the
  // "could not be loaded" state — never invented content.
  const cards = page.locator('a[href^="/blog/"]');
  if ((await cards.count()) === 0) {
    await expect(
      page.getByText(/No articles yet|Blog articles are unavailable right now/),
    ).toBeVisible();
  }
});

test("/blog category filter keeps the filter in the URL", async ({
  page,
}) => {
  await page.goto("/blog?category=explained");
  await expect(
    page.getByRole("heading", { name: "Blog", exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/category=explained/);
  await expect(
    page.getByRole("link", { name: "Explained" }),
  ).toHaveAttribute("aria-current", "true");
});

test("/blog unknown slug 404s honestly", async ({ page }) => {
  await page.goto("/blog/this-article-does-not-exist");
  await expect(
    page.getByRole("heading", { name: /not found/i }),
  ).toBeVisible();
});

test("/guides renders with an honest empty or unavailable state", async ({
  page,
}) => {
  await page.goto("/guides");
  await expect(
    page.getByRole("heading", { name: "Guides", exact: true }),
  ).toBeVisible();
  const cards = page.locator('a[href^="/guides/"]');
  if ((await cards.count()) === 0) {
    await expect(
      page.getByText(/Buying guides coming soon|Guides are unavailable right now/),
    ).toBeVisible();
  }
});

test("/guides unknown slug 404s honestly", async ({ page }) => {
  await page.goto("/guides/this-guide-does-not-exist");
  await expect(
    page.getByRole("heading", { name: /not found/i }),
  ).toBeVisible();
});

test("/sitemap.xml lists /blog and /guides", async ({ page }) => {
  const response = await page.goto("/sitemap.xml");
  expect(response.status()).toBe(200);
  const text = await response.text();
  expect(text).toContain("https://www.techboto.com/blog");
  expect(text).toContain("https://www.techboto.com/guides");
});
