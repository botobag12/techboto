import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Basic-listing surfacing (Menu Atlas model). service.js pulls in
// "@/..." aliased modules the node test runner cannot resolve, so
// these guard the contract at source level, like sitemap.test.js;
// the pure helpers are exercised against the built app.
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const service = read("src/lib/directory/service.js");
const brandsRoute = read("src/app/api/v1/directory/brands/route.js");
const productsRoute = read("src/app/api/v1/directory/products/route.js");
const brandPage = read("src/app/brands/basic/[slug]/page.js");
const productPage = read("src/app/products/basic/[slug]/page.js");
const component = read("src/components/directory/BasicListingPage.js");
const sitemap = read("src/app/sitemap.js");

test("basic summary: labelled basic, noindex, out of sitemap, /basic/ href", () => {
  assert.match(service, /tier: "basic"/);
  assert.match(service, /label: "Basic listing"/);
  assert.match(service, /indexable: false/);
  assert.match(service, /inSitemap: false/);
  assert.match(service, /detailedProfileStatus: "coming-soon"/);
  assert.match(service, /`\/brands\/basic\/\$\{row\.slug\}`/);
  assert.match(service, /`\/products\/basic\/\$\{row\.slug\}`/);
});

test("basic summary: only approved rows, safe urls, source-labelled", () => {
  assert.match(service, /row\.status !== "basic-approved"/);
  assert.match(service, /\.eq\("status", "basic-approved"\)/);
  assert.match(service, /url\.protocol === "https:" \|\| url\.protocol === "http:"/);
  assert.match(service, /official: source\.official === true/);
  assert.match(service, /isValidSlug\(row\.slug\)/);
});

test("list functions degrade to empty when the table is absent", () => {
  assert.match(service, /export async function listBasicListings/);
  assert.match(service, /export function listBasicBrandListings/);
  assert.match(service, /export function listBasicProductListings/);
  assert.match(service, /export async function getBasicBrandListing/);
  assert.match(service, /export async function getBasicProductListing/);
  // Error/absent-table path returns [] rather than throwing
  // (strict mode, for cached datasets, rethrows instead).
  assert.match(service, /if \(error \|\| !Array\.isArray\(data\)\) \{/);
  assert.match(service, /if \(strict\) throw/);
  // All approved rows are paged in, never capped at one response:
  // the basic product catalogue exceeds 1,000 rows.
  assert.match(service, /\.range\(from, to\)/);
  assert.doesNotMatch(service, /limit = 500/);
});

test("merge: detailed/catalogue slug wins, basic never duplicates", () => {
  assert.match(service, /export function mergeBasicListings/);
  assert.match(service, /seen\.has\(basic\.slug\)/);
});

test("API lists include labelled basics by default, opt-out, no totals", () => {
  for (const route of [brandsRoute, productsRoute]) {
    assert.match(route, /includeBasic/);
    assert.match(route, /mergeBasicListings\(/);
    assert.match(route, /indexable: true/); // catalogue/detailed entries
    assert.match(route, /hasMore/);
    assert.doesNotMatch(route, /\btotal\b|\bcount\b/i);
  }
  assert.match(brandsRoute, /listBasicBrandListings\(\)/);
  assert.match(productsRoute, /listBasicProductListings\(\)/);
  // Product basics obey the same brand/type/search filters.
  assert.match(productsRoute, /basic\.brandSlug !== brand/);
  assert.match(productsRoute, /basic\.productTypeSlug !== type/);
});

test("basic pages: noindex/follow, 404 unknown, redirect graduated", () => {
  for (const page of [brandPage, productPage]) {
    assert.match(page, /robots: BASIC_ROBOTS/);
    assert.match(page, /\{ index: false, follow: true \}/);
    assert.match(page, /notFound\(\)/);
    assert.match(page, /joined\.tier !== "basic"\) redirect\(joined\.href\)/);
    assert.match(page, /BasicListingPage/);
  }
  assert.match(brandPage, /canonical: `\/brands\/basic\/\$\{slug\}`/);
  assert.match(productPage, /canonical: `\/products\/basic\/\$\{slug\}`/);
});

test("basic page body: labelled, coming soon, official link new tab, sources", () => {
  assert.match(component, />Basic listing</);
  assert.match(component, /Detailed profile coming soon/);
  assert.match(component, /target="_blank"/);
  assert.match(component, /rel="noopener noreferrer"/);
  assert.match(component, /Official source/);
  assert.match(component, /no compatibility claim/);
  assert.doesNotMatch(component, /pricePosition|£/);
});

test("basic listings stay out of the sitemap", () => {
  assert.doesNotMatch(sitemap, /\/basic\//);
});

test("listing UI: /brands, /products and homepage show approved basics", () => {
  const brandsIndex = read("src/app/brands/page.js");
  const productsIndex = read("src/app/products/page.js");
  const homepage = read("src/app/page.js");
  const cards = read("src/components/directory/BasicListingCards.js");
  const browser = read("src/components/directory/ListingBrowser.js");
  const datasets = read("src/lib/directory/listing-datasets.js");
  // Listing pages are cached shells over the merged dataset;
  // the browser renders basic cards from its rows.
  assert.match(brandsIndex, /loadListingDatasets/);
  assert.match(productsIndex, /loadListingDatasets/);
  assert.match(datasets, /mergeBrandDirectory/);
  assert.match(datasets, /mergeProductDirectory/);
  assert.match(homepage, /getBrandDirectoryListing/);
  assert.match(browser, /BasicListingCards/);
  assert.match(homepage, /BasicListingCards/);
  assert.match(cards, /Basic listing — detailed profile coming soon/);
  assert.match(cards, /href=\{listing\.href\}/);
  assert.match(cards, /grid-cols-2/);
  assert.match(cards, /lg:grid-cols-4/);
  // Empty basic list renders no section at all.
  assert.match(cards, /if \(!listings\?\.length\) return null/);
});

test("seed batch 1: idempotent basics + coverage, no deletes", () => {
  const seed = read(
    "supabase/seed/smart-home-directory/01_basic_listings_batch1.sql",
  );
  assert.match(seed, /insert into public\.directory_staging_candidates/);
  assert.match(seed, /insert into public\.directory_basic_listings/);
  assert.match(seed, /insert into public\.brand_catalogue_coverage/);
  assert.match(seed, /on conflict \(identity_key\)/);
  assert.match(seed, /on conflict \(entity_type, slug\)/);
  assert.match(seed, /on conflict \(brand_id\)/);
  assert.match(seed, /'basic-approved','Rahat Hussain',now\(\)/);
  assert.doesNotMatch(seed, /\bdelete\s+from\b/i);
  for (const slug of [
    "hive", "schlage", "august", "lifx", "wyze",
    "blink", "honeywell-home", "homey", "xiaomi", "sonos",
  ]) {
    assert.match(seed, new RegExp(`'brand\\|${slug}'`));
  }
});

test("brand listing merges catalogue + Sanity detailed + basic (92 vs 100 fix)", () => {
  const brandsPage = read("src/app/brands/page.js");
  assert.match(service, /export function mergeBrandDirectory/);
  assert.match(service, /export async function getBrandDirectoryListing/);
  assert.match(service, /listSanityBrandProfiles/);
  assert.match(brandsPage, /loadListingDatasets\(\)/);
  assert.match(read("src/lib/directory/listing-datasets.js"), /mergeBrandDirectory\(\{/);
  assert.doesNotMatch(brandsPage, /\.slice\(brands\.length\)/);
});

test("brand profile shows its basic products, deduped against detailed", () => {
  const profile = read("src/app/brands/[slug]/page.js");
  assert.match(service, /brandSlug/);
  assert.match(service, /query\.eq\("brand_slug", brandSlug\)/);
  assert.match(profile, /getProductDirectoryListing\(allProducts, \{ brandSlug: brand\.slug \}\)/);
  assert.match(profile, /BasicListingCards/);
  assert.doesNotMatch(profile, /will\s+appear here as they graduate/);
});

test("counts and brand filter include basic-only brands/products", () => {
  const rows = read("src/lib/directory/listing-rows.js");
  const homepage = read("src/app/page.js");
  // Brand counts include visible basic products; the brand filter
  // includes basic-only brands (brandNameBySlug merge).
  assert.match(rows, /productDirectory\.basic/);
  assert.match(rows, /brandNameBySlug/);
  assert.match(homepage, /directory\.detailed\.length \+ directory\.basic\.length/);
});

test("product listing merges catalogue + Sanity detailed + basic (1554/1544 vs 1534 fix)", () => {
  const productsPage = read("src/app/products/page.js");
  assert.match(service, /export function mergeProductDirectory/);
  assert.match(service, /export async function getProductDirectoryListing/);
  assert.match(service, /listSanityProductProfiles/);
  assert.match(productsPage, /loadListingDatasets\(\)/);
  assert.match(read("src/lib/directory/listing-datasets.js"), /mergeProductDirectory\(\{/);
  const archive = read("supabase/seed/smart-home-products/56_archive_superseded_old_basic_products.sql");
  assert.match(archive, /set status = 'archived'/);
  assert.doesNotMatch(archive, /\bdelete\s+from\b/i);
  for (const slug of ["rachio-3", "yeelight-smart-bulb", "imou-cruiser"]) {
    assert.match(archive, new RegExp(`'${slug}'`));
  }
});
