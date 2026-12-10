// Smoke tests for the product-page compatibility modal
// (2026-12-10): click a product → a box asks which device you
// have → the check runs → the result shows on a verdict screen.
//
// Two environments, same spec:
// - Mock data (npm run test:e2e:mock): the mock Supabase server
//   (e2e/mock-supabase.mjs) serves the Anker 565 hub, the 7 dock
//   rules and the 10 starter laptops, so the full flow is tested
//   for real, including a Compatible and an Incompatible result.
// - Default (npm run test:e2e, sandbox with no keys): the product
//   page renders its honest unavailable state, so that test
//   accepts the empty state and the live check is documented in
//   IMPLEMENTATION_PROGRESS.md.
//
// Run the mock suite with: npm run test:e2e:mock

import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const MOCK = process.env.E2E_MOCK_DATA === "1";
const PRODUCT_URL = "/products/anker-565-usb-c-hub";
const SHOTS = join(
  process.cwd(),
  "..",
  "design-check",
  "compatibility-modal-2026-12-10",
);

/**
 * Open the modal from the product page (mock data only).
 * @param {import("@playwright/test").Page} page
 * @returns {Promise<import("@playwright/test").Locator>} The dialog.
 */
async function openModal(page) {
  await page.goto(PRODUCT_URL);
  await expect(
    page.getByRole("heading", { name: "Anker 565 USB-C Hub (11-in-1)" }),
  ).toBeVisible();
  const trigger = page.getByRole("button", {
    name: "Check compatibility",
    exact: true,
  });
  await expect(trigger).toBeVisible();
  await trigger.click();
  const dialog = page.getByRole("dialog", {
    name: "Check compatibility — Anker 565 USB-C Hub (11-in-1)",
  });
  await expect(dialog).toBeVisible();
  return dialog;
}

test("product page shows the compatibility button, or its honest unavailable state", async ({
  page,
}) => {
  await page.goto(PRODUCT_URL);
  if (MOCK) {
    await expect(
      page.getByRole("button", {
        name: "Check compatibility",
        exact: true,
      }),
    ).toBeVisible();
  } else {
    await expect(
      page.getByText("This product is unavailable right now"),
    ).toBeVisible();
  }
});

test("modal lists saved devices and manual entry", async ({ page }) => {
  test.skip(!MOCK, "Needs mock data");
  mkdirSync(SHOTS, { recursive: true });
  const dialog = await openModal(page);
  await expect(
    dialog.getByRole("heading", { name: "Which device do you have?" }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Dell XPS 13 9350 (2024)" }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "MacBook Air 13-inch (M4, 2025)" }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Enter my device details manually" }),
  ).toBeVisible();
  await page.screenshot({ path: join(SHOTS, "modal-device-list.png") });
});

test("picking a saved laptop runs the check and shows a Compatible verdict", async ({
  page,
}) => {
  test.skip(!MOCK, "Needs mock data");
  mkdirSync(SHOTS, { recursive: true });
  const dialog = await openModal(page);
  await dialog
    .getByRole("button", { name: "Dell XPS 13 9350 (2024)" })
    .click();
  await expect(
    dialog.getByText("Answers filled in from Dell XPS 13 9350 (2024)"),
  ).toBeVisible();
  await dialog
    .getByRole("button", { name: "Check compatibility", exact: true })
    .click();
  await expect(
    dialog.getByText("looks compatible with your machine."),
  ).toBeVisible();
  await expect(dialog.getByText("Fit score: 100 / 100.")).toBeVisible();
  await expect(dialog.getByText("Recommended — this product meets every requirement we could check.")).toBeVisible();
  await page.screenshot({ path: join(SHOTS, "modal-result-compatible.png") });
});

test("an under-powered laptop comes back Incompatible", async ({
  page,
}) => {
  test.skip(!MOCK, "Needs mock data");
  const dialog = await openModal(page);
  await dialog
    .getByRole("button", { name: "MacBook Pro 16-inch (M3 Pro, 2023)" })
    .click();
  await dialog
    .getByRole("button", { name: "Check compatibility", exact: true })
    .click();
  await expect(
    dialog.getByText("is not compatible with your machine:"),
  ).toBeVisible();
  await expect(
    dialog.getByText("Not recommended for your machine."),
  ).toBeVisible();
  await expect(
    dialog.getByText("This product delivers 85 W, but your laptop needs 140 W."),
  ).toBeVisible();
  await page.screenshot({
    path: join(SHOTS, "modal-result-incompatible.png"),
  });
});

test("manual entry works for any device", async ({ page }) => {
  test.skip(!MOCK, "Needs mock data");
  const dialog = await openModal(page);
  await dialog
    .getByRole("button", { name: "Enter my device details manually" })
    .click();
  await dialog
    .getByLabel("Your computer's host port")
    .selectOption("USB-C");
  await dialog
    .getByLabel("Thunderbolt support")
    .selectOption("None");
  await dialog.getByLabel("Power delivery your laptop needs").fill("65");
  await dialog.getByLabel("External displays you use").fill("2");
  await dialog
    .getByLabel("Display resolution you need")
    .selectOption("4K");
  await dialog.getByLabel("Your operating system").selectOption("Windows");
  // The ethernet question is optional, but leaving it blank leaves
  // that feature Unknown, so the overall verdict is Conditional
  // rather than Compatible. "None" matches the saved laptops.
  await dialog.getByLabel("Ethernet speed you need").selectOption("None");
  await dialog
    .getByRole("button", { name: "Check compatibility", exact: true })
    .click();
  await expect(
    dialog.getByText("looks compatible with your machine."),
  ).toBeVisible();
});

test("Escape closes the modal and focus returns to the button", async ({
  page,
}) => {
  test.skip(!MOCK, "Needs mock data");
  const dialog = await openModal(page);
  const trigger = page.getByRole("button", {
    name: "Check compatibility",
    exact: true,
  });
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("compatibility page offers saved devices for the product", async ({
  page,
}) => {
  test.skip(!MOCK, "Needs mock data");
  await page.goto("/compatibility");
  await page
    .getByRole("button", { name: /Anker 565 USB-C Hub \(11-in-1\)/ })
    .click();
  await expect(page.getByText("Saved devices")).toBeVisible();
  await page
    .getByRole("button", { name: "Dell XPS 13 9350 (2024)", exact: true })
    .click();
  await expect(
    page.getByText("Answers filled in from Dell XPS 13 9350 (2024)"),
  ).toBeVisible();
});
