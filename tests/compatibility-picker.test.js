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
import {
  closeModalState,
  compatibilityProductView,
  pickProductState,
} from "../src/lib/compatibility/picker.js";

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
    brandSlug: "anker",
    productTypeSlug: null,
    source: "catalogue",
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

// --- Picker open/close state --------------------------------------------
// Clicking a product selects it AND opens the modal for it right
// away; closing the modal keeps the selection so the inline
// questions below still work for the same product. One product at
// a time — the state holds a single slug.

test("pickProductState selects the product and opens the modal", () => {
  const next = pickProductState(
    { selectedSlug: null, modalOpen: false },
    { slug: "anker-565-usb-c-hub" },
  );
  assert.deepEqual(next, {
    selectedSlug: "anker-565-usb-c-hub",
    modalOpen: true,
  });
});

test("pickProductState replaces the previous selection and re-opens the modal", () => {
  const next = pickProductState(
    { selectedSlug: "anker-565-usb-c-hub", modalOpen: false },
    { slug: "caldigit-ts4" },
  );
  assert.deepEqual(next, {
    selectedSlug: "caldigit-ts4",
    modalOpen: true,
  });
});

test("pickProductState never holds two products at once", () => {
  const next = pickProductState(
    { selectedSlug: "anker-565-usb-c-hub", modalOpen: true },
    { slug: "caldigit-ts4" },
  );
  assert.equal(typeof next.selectedSlug, "string");
  assert.equal(next.selectedSlug, "caldigit-ts4");
  assert.equal(next.modalOpen, true);
});

test("closeModalState keeps the selection and only closes the modal", () => {
  const next = closeModalState({
    selectedSlug: "anker-565-usb-c-hub",
    modalOpen: true,
  });
  assert.deepEqual(next, {
    selectedSlug: "anker-565-usb-c-hub",
    modalOpen: false,
  });
});

test("closeModalState on an already-closed modal changes nothing", () => {
  const next = closeModalState({
    selectedSlug: "anker-565-usb-c-hub",
    modalOpen: false,
  });
  assert.deepEqual(next, {
    selectedSlug: "anker-565-usb-c-hub",
    modalOpen: false,
  });
});

// --- Paged product search API helpers -----------------------------------
// The picker list is fetched 48 at a time; these pure helpers are
// the API's validation, filtering and pagination contract.

import {
  parseCompatibilityProductQuery,
  searchCompatibilityProducts,
} from "../src/lib/compatibility/picker.js";

const pickerProducts = [
  { slug: "b-lock", name: "Beta Lock", brandName: "Beta", productTypeSlug: "smart-lock" },
  { slug: "a-camera", name: "Alpha Camera", brandName: "Alpha", productTypeSlug: "security-camera" },
  { slug: "c-lock", name: "Gamma Lock", brandName: "Gamma", productTypeSlug: "smart-lock" },
];

test("searchCompatibilityProducts preserves search, type, order and total", () => {
  const result = searchCompatibilityProducts(pickerProducts, {
    q: "lock",
    type: "smart-lock",
    limit: 1,
    offset: 1,
  });
  assert.deepEqual(result.products.map((p) => p.slug), ["c-lock"]);
  assert.equal(result.total, 2);
  assert.equal(result.hasMore, false);
  assert.deepEqual(result.typeOptions, ["security-camera", "smart-lock"]);
});

test("searchCompatibilityProducts searches brand and type like the old picker", () => {
  assert.equal(searchCompatibilityProducts(pickerProducts, { q: "alpha" }).total, 1);
  assert.equal(searchCompatibilityProducts(pickerProducts, { q: "security-camera" }).total, 1);
  assert.equal(searchCompatibilityProducts(pickerProducts, {}).total, 3);
});

test("parseCompatibilityProductQuery caps page size and validates params", () => {
  assert.deepEqual(
    parseCompatibilityProductQuery(new URLSearchParams("q=lock&type=smart-lock&limit=48&offset=48")),
    { ok: true, slug: null, view: null, q: "lock", type: "smart-lock", limit: 48, offset: 48 },
  );
  assert.equal(parseCompatibilityProductQuery(new URLSearchParams("limit=49")).ok, false);
  assert.equal(parseCompatibilityProductQuery(new URLSearchParams("offset=-1")).ok, false);
  assert.equal(parseCompatibilityProductQuery(new URLSearchParams("type=../admin")).ok, false);
  assert.equal(parseCompatibilityProductQuery(new URLSearchParams(`q=${"x".repeat(101)}`)).ok, false);
});

test("parseCompatibilityProductQuery validates share-link slug mode", () => {
  assert.deepEqual(
    parseCompatibilityProductQuery(new URLSearchParams("slug=aqara-door-lock")),
    { ok: true, slug: "aqara-door-lock", view: null, q: "", type: "all", limit: 48, offset: 0 },
  );
  assert.equal(parseCompatibilityProductQuery(new URLSearchParams("slug=../admin")).ok, false);
  assert.equal(parseCompatibilityProductQuery(new URLSearchParams("slug=Aqara Lock")).ok, false);
  assert.equal(parseCompatibilityProductQuery(new URLSearchParams("slug=")).ok, false);
});

test("searchCompatibilityProducts presorted path matches sorted path", () => {
  const presorted = [...pickerProducts].sort((a, b) => a.name.localeCompare(b.name));
  const typeOptions = ["security-camera", "smart-lock"];
  const cached = searchCompatibilityProducts(
    presorted,
    { q: "lock", type: "smart-lock", limit: 1, offset: 1 },
    { presorted: true, typeOptions },
  );
  const plain = searchCompatibilityProducts(pickerProducts, {
    q: "lock",
    type: "smart-lock",
    limit: 1,
    offset: 1,
  });
  assert.deepEqual(cached, plain);
});


import {
  buildCompatibilityProductIndex,
  compatibilityPickerListView,
  compatibilityThumbnailSrc,
  decodeCompatibilityProductIndex,
  searchCompatibilityIndex,
} from "../src/lib/compatibility/picker.js";
import { isCacheableCompatibilityProductsRequest } from "../src/lib/cloudflare/public-api-cache.js";

test("compact index round-trips selection fields without summaries", () => {
  const products = [
    {
      id: "sanity-id", slug: "aqara-smart-lock-u100", name: "Aqara Smart Lock U100",
      model: "U100", category_id: "smart-home", product_type_id: "smart-lock",
      brandName: "Aqara", brandSlug: "aqara", productTypeSlug: "smart-lock",
      source: "sanity", summary: "Long summary must not enter the index",
      image: { src: "https://cdn.sanity.io/images/k9hdnqf8/production/x-1200x1200.jpg?w=800&auto=format&q=75", alt: "Lock" },
    },
    {
      id: "catalogue-id", slug: "beta-camera", name: "Beta Camera", model: null,
      category_id: "cat-id", product_type_id: "type-id", brandName: "Beta",
      brandSlug: "beta", productTypeSlug: "security-camera", source: "catalogue",
      image: null,
    },
  ];
  const payload = buildCompatibilityProductIndex(products, ["security-camera", "smart-lock"]);
  assert.equal(JSON.stringify(payload).includes("Long summary"), false);
  const decoded = decodeCompatibilityProductIndex(payload);
  assert.equal(decoded[0].slug, "aqara-smart-lock-u100");
  assert.equal(decoded[0].source, "sanity");
  assert.match(decoded[0].image.src, /w=160/);
  assert.equal(decoded[1].category_id, "cat-id");
  assert.deepEqual(
    searchCompatibilityIndex(decoded, { q: "aqara smart lock u100", type: "smart-lock" }).products.map((p) => p.slug),
    ["aqara-smart-lock-u100"],
  );
  assert.equal(searchCompatibilityIndex(decoded, { q: "beta", type: "smart-lock" }).total, 0);
  assert.equal(searchCompatibilityIndex(decoded, { limit: 1 }).hasMore, true);
});

test("picker list view strips summary and shrinks Sanity thumbnails", () => {
  const view = compatibilityPickerListView({
    slug: "lock", summary: "omit", image: {
      src: "https://cdn.sanity.io/images/p/d/x.jpg?w=800", alt: "Lock",
    },
  });
  assert.equal("summary" in view, false);
  assert.equal(view.id, "lock");
  assert.match(view.image.src, /w=160/);
  assert.equal(compatibilityThumbnailSrc("/images/local.webp"), "/images/local.webp");
});

test("parseCompatibilityProductQuery accepts only the index view", () => {
  assert.equal(parseCompatibilityProductQuery(new URLSearchParams("view=index")).view, "index");
  assert.equal(parseCompatibilityProductQuery(new URLSearchParams("view=all")).ok, false);
});

test("edge cache is limited to picker GETs", () => {
  assert.equal(isCacheableCompatibilityProductsRequest(new Request("https://example.com/api/compatibility/products?view=index")), true);
  assert.equal(isCacheableCompatibilityProductsRequest(new Request("https://example.com/api/compatibility/check", { method: "POST" })), false);
  assert.equal(isCacheableCompatibilityProductsRequest(new Request("https://example.com/admin")), false);
});


import { fetchWithTimeout } from "../src/lib/compatibility/picker.js";

test("fetchWithTimeout bounds a hanging picker request", async () => {
  const hangingFetch = (url, options) => new Promise((resolve, reject) => {
    options.signal.addEventListener("abort", () => {
      const error = new Error("aborted");
      error.name = "AbortError";
      reject(error);
    });
  });
  await assert.rejects(
    fetchWithTimeout("/api/compatibility/products?view=index", {}, 5, hangingFetch),
    (error) => error.name === "TimeoutError",
  );
});

test("fetchWithTimeout preserves external cancellation", async () => {
  const controller = new AbortController();
  const hangingFetch = (url, options) => new Promise((resolve, reject) => {
    options.signal.addEventListener("abort", () => {
      const error = new Error("aborted");
      error.name = "AbortError";
      reject(error);
    });
  });
  const pending = fetchWithTimeout("/x", { signal: controller.signal }, 1000, hangingFetch);
  controller.abort();
  await assert.rejects(pending, (error) => error.name === "AbortError");
});
