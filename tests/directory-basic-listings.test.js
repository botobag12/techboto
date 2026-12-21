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
  // Error/absent-table path returns [] rather than throwing.
  assert.match(service, /if \(error \|\| !Array\.isArray\(data\)\) return \[\];/);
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
