import test from "node:test";
import assert from "node:assert/strict";
import { ADMIN_SITES, resolveAdminSite, adminSiteHref } from "../src/lib/admin/sites.js";
import { getAdminDashboardStats, listAdminProducts } from "../src/lib/admin/products.js";
import { listAdminBrands } from "../src/lib/admin/taxonomy.js";
import { FakeSupabase } from "./fake-supabase.js";

/** @returns {FakeSupabase} */
function seed() {
  return new FakeSupabase({
    categories: [
      { id: "cat-smart", slug: "smart-home", is_active: true },
      { id: "cat-photo", slug: "photography", is_active: true },
    ],
    product_types: [
      { id: "t1", category_id: "cat-smart", is_active: true },
      { id: "t2", category_id: "cat-photo", is_active: true },
    ],
    brands: [
      { id: "b1", name: "Aqara", slug: "aqara", is_active: true },
      { id: "b2", name: "Canon", slug: "canon", is_active: true },
    ],
    products: [
      { id: "p1", category_id: "cat-smart", brand_id: "b1", name: "Hub", slug: "hub", status: "published", verification_status: "verified", created_at: "2026-12-02" },
      { id: "p2", category_id: "cat-photo", brand_id: "b2", name: "Camera", slug: "camera", status: "published", verification_status: "verified", created_at: "2026-12-03" },
    ],
    reported_data_issues: [{ id: "i1", product_id: "p2", status: "open" }],
    product_media: [{ id: "m1", product_id: "p1" }, { id: "m2", product_id: "p2" }],
    product_sources: [{ id: "s1", product_id: "p1" }],
    admin_audit_log: [],
  });
}

test("site registry defaults to Smart Home and keeps future sites separate", () => {
  assert.equal(ADMIN_SITES[0].slug, "smart-home");
  assert.equal(resolveAdminSite(undefined).slug, "smart-home");
  assert.equal(resolveAdminSite("unknown").slug, "smart-home");
  assert.equal(resolveAdminSite("all").isAll, true);
  assert.equal(adminSiteHref("/admin/products", "photography"), "/admin/products?site=photography");
});

test("dashboard, products and brands never mix another site", async () => {
  const stats = await getAdminDashboardStats(seed(), { categorySlug: "smart-home" });
  assert.equal(stats.byStatus.published, 1);
  assert.equal(stats.openIssues, 0);
  assert.equal(stats.mediaCount, 1);
  assert.deepEqual(stats.catalogue, { categories: 1, productTypes: 1, brands: 1, brandsPublished: 1 });
  const products = await listAdminProducts(seed(), { categorySlug: "smart-home" });
  assert.deepEqual(products.products.map((p) => p.slug), ["hub"]);
  const brands = await listAdminBrands(seed(), { categorySlug: "smart-home" });
  assert.deepEqual(brands.brands.map((b) => b.slug), ["aqara"]);
});
