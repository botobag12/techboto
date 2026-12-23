import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { searchCatalogue } from "../src/lib/search/catalogue-search.js";
import { paginateItems } from "../src/lib/directory/pagination.js";
import { countNoun } from "../src/lib/utils/plural.js";
import { brandDisplayName } from "../src/lib/brands/display.js";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// 20 detailed Aqara products (Sanity) + 2 catalogue rows merged to
// 20 rows total, as the listing dataset holds them.
const aqaraRows = Array.from({ length: 20 }, (_, i) => ({
  kind: "detailed",
  name: `Aqara Product ${i + 1}`,
  slug: `aqara-product-${i + 1}`,
  tier: "detailed",
  brandSlug: "aqara",
  brandName: "Aqara",
  typeSlug: "smart-sensor",
  protocols: [],
  ecosystems: [],
  searchText: `Aqara Product ${i + 1} Aqara`,
  sortName: `Aqara Product ${i + 1}`,
}));

test("search covers the full detailed catalogue, not catalogue rows only", () => {
  const outcome = searchCatalogue({
    productRows: aqaraRows,
    brandRows: [{
      kind: "detailed", name: "Aqara", slug: "aqara", tier: "detailed",
      brandSlug: "aqara", brandName: "Aqara", productCount: 20,
      searchText: "Aqara smart home", sortName: "Aqara",
    }],
    types: [["smart-lock", "Locks & access", "Smart locks"]],
    posts: [{ slug: "best-locks", title: "Best smart locks", excerpt: "Aqara and others", category: "locks" }],
    q: "Aqara",
    page: 1,
    pageSize: 12,
  });
  assert.equal(outcome.products.total, 20);
  assert.equal(outcome.products.items.length, 12);
  assert.equal(outcome.products.totalPages, 2);
  assert.equal(outcome.brands.length, 1);
  assert.equal(outcome.articles.length, 1);
  const page2 = searchCatalogue({ productRows: aqaraRows, q: "Aqara", page: 2, pageSize: 12 });
  assert.equal(page2.products.items.length, 8);
});

test("brand pagination: combined list, no phantom page 2", () => {
  const twenty = Array.from({ length: 20 }, (_, i) => ({ slug: `p${i}` }));
  const page1 = paginateItems(twenty, 1, 12);
  assert.equal(page1.items.length, 12);
  assert.equal(page1.totalPages, 2);
  assert.equal(paginateItems(twenty, 2, 12).items.length, 8);
  assert.equal(paginateItems(twenty.slice(0, 12), 1, 12).totalPages, 1);
  assert.equal(paginateItems(twenty, 99, 12).page, 2);
  assert.equal(paginateItems([], 1, 12).totalPages, 1);
});

test("countNoun never double-pluralises and always spaces", () => {
  assert.equal(countNoun(1534, "smart home products"), "1534 smart home products");
  assert.equal(countNoun(100, "smart home brands"), "100 smart home brands");
  assert.equal(countNoun(1, "product"), "1 product");
  assert.equal(countNoun(17, "product"), "17 products");
});

test("brand display name fixes acronym casing only", () => {
  assert.equal(brandDisplayName("Adt"), "ADT");
  assert.equal(brandDisplayName("Aqara"), "Aqara");
  assert.equal(brandDisplayName("TP-Link"), "TP-Link");
  assert.equal(brandDisplayName(null), null);
});

test("Clear and pagination handlers attach to the links themselves", () => {
  const browser = read("src/components/directory/ListingBrowser.js");
  const filterBar = read("src/components/directory/ListingFilterBar.js");
  const pagination = read("src/components/ui/Pagination.js");
  assert.match(filterBar, /onClick=\{onClear\}/);
  assert.match(browser, /onClear=\{handleClear\}/);
  assert.match(browser, /navigate\(defaultFilters\)/);
  assert.match(pagination, /onNavigate\(page - 1, e\)/);
  assert.match(browser, /onNavigate=\{handlePageNavigate\}/);
  // Back/Forward and session cache restore without a round trip.
  assert.match(browser, /addEventListener\("popstate", fromUrl\)/);
  assert.match(browser, /cacheRef\.current\.get\(href\)/);
});
