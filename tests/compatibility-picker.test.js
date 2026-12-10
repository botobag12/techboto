// Tests for the compatibility picker's product view
// (src/lib/compatibility/picker.js): the minimal shape the checker
// receives, including the thumbnail image passed through from the
// product's embedded primary media.
//
// The helper is pure (productCardImage over the primary_media
// embed), so it runs without a database. The client component
// renders the image with ProductThumb; that rendering is covered by
// the Playwright tests in e2e/product-images.spec.js, which seed
// the compare tray — the same component — from localStorage.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { compatibilityProductView } from "../src/lib/compatibility/picker.js";

/**
 * A published product fixture with a licensed primary image.
 * @param {object} [overrides]
 * @returns {object}
 */
function productFixture(overrides = {}) {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    category_id: "22222222-2222-4222-8222-222222222222",
    product_type_id: "33333333-3333-4333-8333-333333333333",
    name: "Anker 565 USB-C Hub",
    model: "A8393",
    slug: "anker-565-usb-c-hub",
    brands: { name: "Anker", slug: "anker" },
    primary_media: {
      storage_path: "products/anker-565-usb-c-hub/anker-565-usb-c-hub.webp",
      alt_text: "Anker 565 USB-C Hub",
      caption: null,
      attribution_required: false,
      attribution_text: null,
    },
    ...overrides,
  };
}

test("compatibilityProductView passes the thumbnail image through", () => {
  assert.deepEqual(compatibilityProductView(productFixture()), {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Anker 565 USB-C Hub",
    slug: "anker-565-usb-c-hub",
    model: "A8393",
    category_id: "22222222-2222-4222-8222-222222222222",
    product_type_id: "33333333-3333-4333-8333-333333333333",
    brandName: "Anker",
    image: {
      src: "/images/products/anker-565-usb-c-hub.webp",
      alt: "Anker 565 USB-C Hub",
    },
  });
});

test("compatibilityProductView keeps only src and alt for the image", () => {
  const view = compatibilityProductView(
    productFixture({
      primary_media: {
        storage_path: "products/anker-565-usb-c-hub/anker-565-usb-c-hub.webp",
        alt_text: "Anker 565 USB-C Hub",
        caption: "A caption the picker must not carry",
        attribution_required: true,
        attribution_text: "Photo: Anker",
      },
    }),
  );
  assert.deepEqual(Object.keys(view.image).sort(), ["alt", "src"]);
});

test("compatibilityProductView returns a null image without a primary image", () => {
  const view = compatibilityProductView(
    productFixture({ primary_media: null }),
  );
  assert.equal(view.image, null);
  assert.equal(view.name, "Anker 565 USB-C Hub");
  assert.equal(view.brandName, "Anker");
});

test("compatibilityProductView returns a null image when the media row has no file", () => {
  const view = compatibilityProductView(
    productFixture({ primary_media: { storage_path: null, alt_text: "" } }),
  );
  assert.equal(view.image, null);
});

test("compatibilityProductView handles a product with no brand", () => {
  const view = compatibilityProductView(
    productFixture({ brands: null }),
  );
  assert.equal(view.brandName, null);
  assert.equal(
    view.image.src,
    "/images/products/anker-565-usb-c-hub.webp",
  );
});
