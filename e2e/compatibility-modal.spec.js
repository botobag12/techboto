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
  // Clicking a product opens the modal — dismiss it, and the
  // product stays selected with the inline questions usable.
  const dialog = page.getByRole("dialog", {
    name: "Check compatibility — Anker 565 USB-C Hub (11-in-1)",
  });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Saved devices")).toBeVisible();
  await page
    .getByRole("button", { name: "Dell XPS 13 9350 (2024)", exact: true })
    .click();
  await expect(
    page.getByText("Answers filled in from Dell XPS 13 9350 (2024)"),
  ).toBeVisible();
});

// --- Picker modal (2026-12-10): clicking a product on
// /compatibility must open the device box right there, never just
// flip the button to "Selected". Closing it keeps the selection
// and drops the user at the inline questions; running a check
// moves the view to the result on its own. ---------------------------

const PICKER_SHOTS = join(
  process.cwd(),
  "..",
  "design-check",
  "compatibility-picker-modal-2026-12-10",
);

/**
 * Click a product in the /compatibility picker and expect the
 * modal to open for it immediately.
 * @param {import("@playwright/test").Page} page
 * @returns {Promise<import("@playwright/test").Locator>} The dialog.
 */
async function openPickerModal(page) {
  await page.goto("/compatibility");
  await page
    .getByRole("button", { name: /Anker 565 USB-C Hub \(11-in-1\)/ })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "Check compatibility — Anker 565 USB-C Hub (11-in-1)",
  });
  await expect(dialog).toBeVisible();
  return dialog;
}

/**
 * Whether the element's top edge is inside the viewport — the
 * honest check that a smooth scroll has brought it into view.
 * @param {import("@playwright/test").Locator} locator
 * @returns {Promise<boolean>}
 */
async function isInViewport(locator) {
  return locator.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return rect.top >= 0 && rect.top < window.innerHeight;
  });
}

test("picker click opens the modal at once, button still says Check compatibility", async ({
  page,
}) => {
  test.skip(!MOCK, "Needs mock data");
  mkdirSync(PICKER_SHOTS, { recursive: true });
  const dialog = await openPickerModal(page);
  await expect(
    dialog.getByRole("heading", { name: "Which device do you have?" }),
  ).toBeVisible();
  // The picker button keeps its action label — it never just
  // flips to a passive "Selected" — with a small Selected pill
  // marking the chosen product.
  const pickerButton = page.getByRole("button", {
    name: /Anker 565 USB-C Hub \(11-in-1\)/,
  });
  await expect(pickerButton).toContainText("Check compatibility");
  await expect(pickerButton.locator("text=Selected")).toBeVisible();
  await page.screenshot({ path: join(PICKER_SHOTS, "picker-modal-open.png") });
});

test("closing the modal scrolls to the inline questions", async ({
  page,
}) => {
  test.skip(!MOCK, "Needs mock data");
  const dialog = await openPickerModal(page);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  // The view travels to step 2 on its own — no manual scrolling.
  const step2 = page.getByRole("heading", {
    name: "Tell us about your machine",
  });
  await expect
    .poll(() => isInViewport(step2), { timeout: 5000 })
    .toBe(true);
});

test("inline check moves the view to the result on its own", async ({
  page,
}) => {
  test.skip(!MOCK, "Needs mock data");
  const dialog = await openPickerModal(page);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page
    .getByRole("button", { name: "Dell XPS 13 9350 (2024)", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Check compatibility", exact: true })
    .click();
  await expect(
    page.getByText("looks compatible with your machine."),
  ).toBeVisible();
  const resultHeading = page.getByRole("heading", {
    name: /3\. Result for Anker 565 USB-C Hub \(11-in-1\)/,
  });
  await expect
    .poll(() => isInViewport(resultHeading), { timeout: 5000 })
    .toBe(true);
});

test("modal and inline checks produce the same share link", async ({
  page,
}) => {
  test.skip(!MOCK, "Needs mock data");
  const dialog = await openPickerModal(page);
  await dialog
    .getByRole("button", { name: "Dell XPS 13 9350 (2024)" })
    .click();
  await dialog
    .getByRole("button", { name: "Check compatibility", exact: true })
    .click();
  await expect(
    dialog.getByText("looks compatible with your machine."),
  ).toBeVisible();
  const modalHref = await dialog
    .getByRole("link", { name: "View the full check" })
    .getAttribute("href");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  // The same answers, entered inline, must build the same link.
  await page
    .getByRole("button", { name: "Dell XPS 13 9350 (2024)", exact: true })
    .click();
  await expect(
    page.getByText("Answers filled in from Dell XPS 13 9350 (2024)"),
  ).toBeVisible();
  const inlineHref = await page
    .getByRole("link", { name: "Open this check as a link" })
    .getAttribute("href");
  expect(modalHref).toBe(inlineHref);
});

test("typing in the modal keeps focus in the field", async ({ page }) => {
  test.skip(!MOCK, "Needs mock data");
  const dialog = await openPickerModal(page);
  await dialog
    .getByRole("button", { name: "Enter my device details manually" })
    .click();
  const powerField = dialog.getByLabel("Power delivery your laptop needs");
  await powerField.click();
  // Typed character by character, like a real user: if focus were
  // yanked out after the first keystroke, the second would be lost.
  await page.keyboard.type("65");
  await expect(powerField).toHaveValue("65");
  await expect(powerField).toBeFocused();
});

test("picker grid is 3 across on desktop, 2 across on mobile", async ({
  page,
}) => {
  test.skip(!MOCK, "Needs mock data");
  mkdirSync(PICKER_SHOTS, { recursive: true });
  const pickerGrid = page.locator(
    "section[aria-labelledby='pick-product'] ul",
  );
  const columnCount = () =>
    pickerGrid.evaluate(
      (element) =>
        getComputedStyle(element).gridTemplateColumns.split(" ").length,
    );

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/compatibility");
  await expect(pickerGrid).toBeVisible();
  expect(await columnCount()).toBe(3);
  // All three mock products sit on one row.
  const tops = await page
    .locator("section[aria-labelledby='pick-product'] ul > li")
    .evaluateAll((items) =>
      items.map((item) => item.getBoundingClientRect().top),
    );
  expect(new Set(tops).size).toBe(1);
  await page.screenshot({
    path: join(PICKER_SHOTS, "picker-grid-desktop.png"),
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => columnCount(), { timeout: 5000 }).toBe(2);
  // Two across on a phone, with the product names still readable.
  await expect(
    page.getByRole("button", { name: /CalDigit TS4 Thunderbolt Station 4/ }),
  ).toBeVisible();
  await page.screenshot({
    path: join(PICKER_SHOTS, "picker-grid-mobile.png"),
  });
});

test("selected picker card is obvious, hover lifts a card", async ({
  page,
}) => {
  test.skip(!MOCK, "Needs mock data");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/compatibility");
  const ankerButton = page.getByRole("button", {
    name: /Anker 565 USB-C Hub \(11-in-1\)/,
  });
  await ankerButton.click();
  await page.keyboard.press("Escape");
  // Selected: the soft navy tint (brand-soft #E8EEF7).
  await expect(ankerButton).toHaveCSS(
    "background-color",
    "rgb(232, 238, 247)",
  );
  // Hover: the card lifts (a transform is applied).
  const caldigitButton = page.getByRole("button", {
    name: /CalDigit TS4 Thunderbolt Station 4/,
  });
  await caldigitButton.hover();
  const transform = await caldigitButton.evaluate(
    (element) => getComputedStyle(element).transform,
  );
  expect(transform).not.toBe("none");
});
