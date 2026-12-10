// Smoke tests for product images everywhere they belong
// (2026-12-10): the compatibility picker thumbnails, listing images
// filling the box (object-cover), and thumbnails on the compare
// tray, compare index and compare headers.
//
// The compare tray and index read from localStorage, so those tests
// seed two tray items (one with a photo, one without) and assert
// the shared ProductThumb renders the image or the neutral "No
// image" placeholder — no Supabase data needed. The compatibility
// picker needs live catalogue data: in the sandbox (no Supabase
// keys) the page renders its honest unavailable state, so that test
// accepts either the picker (every button with a thumbnail or a
// placeholder) or the empty state, and the live check is documented
// in IMPLEMENTATION_PROGRESS.md.
//
// The ProductCard object-cover check is a source regression guard:
// no ProductCard renders with an image in the sandbox without live
// data, so the spec asserts the class in the component source and
// the owner checks the rendered cards live after pulling.
//
// Run with: npm run test:e2e

import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const TRAY_ITEMS = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    slug: "caldigit-ts4-thunderbolt-station-4",
    name: "CalDigit TS4",
    model: "Thunderbolt Station 4",
    brandName: "CalDigit",
    imageSrc: "/images/products/caldigit-ts4-thunderbolt-station-4.webp",
    imageAlt: "CalDigit TS4 Thunderbolt dock",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    slug: "anker-565-usb-c-hub",
    name: "Anker 565 USB-C Hub",
    model: "A8393",
    brandName: "Anker",
    imageSrc: null,
    imageAlt: null,
  },
];

/**
 * Seed the compare tray before the page loads, so the tray renders
 * from the stored items on first paint.
 * @param {import("@playwright/test").Page} page
 * @returns {Promise<void>}
 */
async function seedTray(page) {
  await page.addInitScript((items) => {
    window.localStorage.setItem(
      "techboto-compare-tray-v1",
      JSON.stringify(items),
    );
  }, TRAY_ITEMS);
}

test("compare tray shows a thumbnail photo and a placeholder", async ({
  page,
}) => {
  await seedTray(page);
  await page.goto("/");

  const tray = page.locator("text=Compare 2 of 4").locator("..");
  await expect(tray).toBeVisible();
  const photo = tray.locator(
    'img[src="/images/products/caldigit-ts4-thunderbolt-station-4.webp"]',
  );
  await expect(photo).toBeVisible();
  await expect(photo).toHaveClass(/object-cover/);
  await expect(tray.getByText("No image")).toBeVisible();
});

test("compare index lists each product with its thumbnail", async ({
  page,
}) => {
  await seedTray(page);
  await page.goto("/compare");

  // Scope to <main>: the same thumbnail also appears in the fixed
  // compare tray at the bottom of the page.
  const main = page.locator("main");
  await expect(
    main.locator(
      'img[src="/images/products/caldigit-ts4-thunderbolt-station-4.webp"]',
    ),
  ).toBeVisible();
  await expect(main.getByText("No image")).toBeVisible();
  await expect(
    main.getByRole("link", { name: "View product" }),
  ).toHaveCount(2);
});

test("compatibility picker shows a thumbnail per product, or its honest empty state", async ({
  page,
}) => {
  await page.goto("/compatibility");

  const pickerButtons = page.locator(
    'section[aria-labelledby="pick-product"] button[aria-pressed]',
  );
  if ((await pickerButtons.count()) > 0) {
    for (const button of await pickerButtons.all()) {
      const hasPhoto = (await button.locator("img").count()) > 0;
      const hasPlaceholder =
        (await button.getByText("No image").count()) > 0;
      expect(hasPhoto || hasPlaceholder).toBe(true);
    }
  } else {
    await expect(
      page.getByText("Compatibility checking is unavailable right now"),
    ).toBeVisible();
  }
});

test("listing and detail images fill the box (object-cover)", async () => {
  // Source regression guard — see the file header for why this
  // asserts on the component source rather than a render.
  const productCard = readFileSync(
    "src/components/products/ProductCard.js",
    "utf8",
  );
  expect(productCard).toContain("object-cover");
  expect(productCard).not.toContain("object-contain");

  const productPage = readFileSync(
    "src/app/products/[slug]/page.js",
    "utf8",
  );
  expect(productPage).toContain("object-cover");
  expect(productPage).not.toContain("object-contain");

  const comparePage = readFileSync(
    "src/app/compare/[slug]/page.js",
    "utf8",
  );
  expect(comparePage).toContain("object-cover");
  expect(comparePage).not.toContain("object-contain");

  const categoryCard = readFileSync(
    "src/components/products/CategoryCard.js",
    "utf8",
  );
  expect(categoryCard).toContain("object-cover");
});
