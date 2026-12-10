// Tests for the admin taxonomy library (src/lib/admin/taxonomy.js)
// and its Zod schemas (src/lib/admin/validation.js).
//
// Mutations run against the in-memory fake client
// (tests/fake-supabase.js): the assertions are that the right rows
// are written, that slug uniqueness and in-use checks refuse before
// any write, and that every successful mutation writes its
// application-level audit row with the actor. categories,
// product_types and brands have no row-level audit trigger
// (DATABASE_SCHEMA.md §2.19), so the explicit app-level row is the
// only record of these changes.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import {
  adminCategoryCreateSchema,
  adminCategoryUpdateSchema,
  adminProductTypeCreateSchema,
  adminBrandCreateSchema,
} from "../src/lib/admin/validation.js";
import {
  listAdminCategories,
  getAdminCategoryById,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
  listAdminProductTypes,
  getAdminProductTypeById,
  createAdminProductType,
  updateAdminProductType,
  deleteAdminProductType,
  listAdminBrands,
  getAdminBrandById,
  createAdminBrand,
  updateAdminBrand,
  deleteAdminBrand,
} from "../src/lib/admin/taxonomy.js";
import { FakeSupabase } from "./fake-supabase.js";

const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const CAT_PHOTO = "22222222-2222-4222-8222-222222222222";
const CAT_HOME = "33333333-3333-4333-8333-333333333333";
const CAT_EMPTY = "44444444-4444-4444-8444-444444444444";
const TYPE_CAMERA = "55555555-5555-4555-8555-555555555555";
const TYPE_LIGHT = "66666666-6666-4666-8666-666666666666";
const TYPE_UNUSED = "77777777-7777-4777-8777-777777777777";
const BRAND_USED = "88888888-8888-4888-8888-888888888888";
const BRAND_FREE = "99999999-9999-4999-8999-999999999999";

/**
 * A seeded fake client: two categories (one holding two types, one
 * empty), three product types (one used by a product and a spec
 * definition), two brands (one used by a product).
 * @returns {FakeSupabase} The fake client with the fixtures loaded.
 */
function seed() {
  return new FakeSupabase({
    categories: [
      {
        id: CAT_PHOTO, name: "Photography", slug: "photography",
        short_name: "Photo", description: "Cameras.", icon_key: "camera",
        sort_order: 0, is_active: true,
      },
      {
        id: CAT_HOME, name: "Smart home", slug: "smart-home",
        short_name: "Home", description: "Home tech.", icon_key: "home",
        sort_order: 1, is_active: true,
      },
      {
        id: CAT_EMPTY, name: "Empty", slug: "empty",
        short_name: null, description: null, icon_key: null,
        sort_order: 2, is_active: false,
      },
    ],
    product_types: [
      {
        id: TYPE_CAMERA, category_id: CAT_PHOTO, name: "Mirrorless camera",
        slug: "mirrorless-camera", description: null, segment: "Pro",
        sort_order: 0, is_active: true,
      },
      {
        id: TYPE_LIGHT, category_id: CAT_HOME, name: "Smart light",
        slug: "smart-light", description: null, segment: null,
        sort_order: 0, is_active: true,
      },
      {
        id: TYPE_UNUSED, category_id: CAT_HOME, name: "Unused type",
        slug: "unused-type", description: null, segment: null,
        sort_order: 1, is_active: true,
      },
    ],
    brands: [
      {
        id: BRAND_USED, name: "Acme", slug: "acme", description: null,
        website_url: "https://acme.example.test", country_of_origin: "US",
        is_active: true,
      },
      {
        id: BRAND_FREE, name: "Freebrand", slug: "freebrand",
        description: null, website_url: null, country_of_origin: null,
        is_active: true,
      },
    ],
    products: [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        category_id: CAT_PHOTO, product_type_id: TYPE_CAMERA,
        brand_id: BRAND_USED, name: "Acme One", slug: "acme-one",
        status: "published", verification_status: "verified",
      },
    ],
    specification_definitions: [
      {
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        product_type_id: TYPE_CAMERA, key: "sensor_size",
      },
    ],
    admin_audit_log: [],
  });
}

/**
 * @param {FakeSupabase} fake
 * @param {string} table
 * @returns {object[]} The audit rows for one table.
 */
function auditRowsFor(fake, table) {
  return (fake.tables.admin_audit_log ?? []).filter(
    (row) => row.table_name === table,
  );
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

test("category list returns all rows with type counts, paginated", async () => {
  const fake = seed();
  const page = await listAdminCategories(fake, { perPage: 2 });
  assert.equal(page.total, 3);
  assert.equal(page.categories.length, 2);
  assert.equal(page.totalPages, 2);
  assert.equal(page.typeCounts.get(CAT_PHOTO), 1);
  assert.equal(page.typeCounts.get(CAT_HOME), 2);
  assert.equal(page.typeCounts.get(CAT_EMPTY) ?? 0, 0);
});

test("category list search matches name and slug", async () => {
  const fake = seed();
  const byName = await listAdminCategories(fake, { q: "photo" });
  assert.equal(byName.total, 1);
  assert.equal(byName.categories[0].slug, "photography");
  const bySlug = await listAdminCategories(fake, { q: "smart-home" });
  assert.equal(bySlug.total, 1);
  assert.equal(bySlug.categories[0].slug, "smart-home");
});

test("category detail carries its type count, unknown id is null", async () => {
  const fake = seed();
  const loaded = await getAdminCategoryById(fake, CAT_HOME);
  assert.equal(loaded.category.name, "Smart home");
  assert.equal(loaded.typeCount, 2);
  assert.equal(
    await getAdminCategoryById(fake, "00000000-0000-4000-8000-000000000000"),
    null,
  );
});

test("creating a category writes the row and an audit row", async () => {
  const fake = seed();
  const result = await createAdminCategory(fake, ADMIN_ID, {
    name: "NAS & storage",
    slug: "nas-storage",
    short_name: "NAS",
    description: "Storage.",
    icon_key: "server",
    sort_order: 3,
    is_active: true,
  });
  assert.equal(result.ok, true);
  assert.equal(result.category.slug, "nas-storage");
  const rows = auditRowsFor(fake, "categories");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].action, "insert");
  assert.equal(rows[0].actor_id, ADMIN_ID);
  assert.equal(rows[0].record_id, result.category.id);
});

test("creating a category with a duplicate slug is refused", async () => {
  const fake = seed();
  const result = await createAdminCategory(fake, ADMIN_ID, {
    name: "Photography again",
    slug: "photography",
    short_name: null,
    description: null,
    icon_key: null,
    sort_order: 9,
    is_active: true,
  });
  assert.equal(result.ok, false);
  assert.match(result.error, /already exists/);
  assert.equal(fake.tables.categories.length, 3);
  assert.equal(auditRowsFor(fake, "categories").length, 0);
});

test("updating a category changes mutable fields and audits the change", async () => {
  const fake = seed();
  const result = await updateAdminCategory(fake, ADMIN_ID, CAT_PHOTO, {
    name: "Photography & cameras",
    description: "Cameras and lenses.",
    sort_order: 5,
    is_active: true,
  });
  assert.equal(result.ok, true);
  assert.equal(result.category.name, "Photography & cameras");
  assert.equal(result.category.slug, "photography");
  const rows = auditRowsFor(fake, "categories");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].action, "update");
  assert.equal(rows[0].previous_values.name, "Photography");
});

test("updating an unknown category is refused", async () => {
  const fake = seed();
  const result = await updateAdminCategory(
    fake,
    ADMIN_ID,
    "00000000-0000-4000-8000-000000000000",
    { name: "Ghost", description: null, sort_order: 0, is_active: true },
  );
  assert.equal(result.ok, false);
  assert.match(result.error, /not found/);
});

test("deleting a category with types is refused; an empty one deletes", async () => {
  const fake = seed();
  const refused = await deleteAdminCategory(fake, ADMIN_ID, CAT_PHOTO);
  assert.equal(refused.ok, false);
  assert.match(refused.error, /product type/);
  assert.equal(fake.tables.categories.length, 3);

  const deleted = await deleteAdminCategory(fake, ADMIN_ID, CAT_EMPTY);
  assert.equal(deleted.ok, true);
  assert.equal(fake.tables.categories.length, 2);
  assert.equal(auditRowsFor(fake, "categories").length, 1);
  assert.equal(auditRowsFor(fake, "categories")[0].action, "delete");
});

// ---------------------------------------------------------------------------
// Product types
// ---------------------------------------------------------------------------

test("product-type list filters by category and search", async () => {
  const fake = seed();
  const byCategory = await listAdminProductTypes(fake, {
    categoryId: CAT_HOME,
  });
  assert.equal(byCategory.total, 2);
  const bySearch = await listAdminProductTypes(fake, { q: "mirrorless" });
  assert.equal(bySearch.total, 1);
  assert.equal(bySearch.productTypes[0].slug, "mirrorless-camera");
});

test("product-type detail carries product and definition counts", async () => {
  const fake = seed();
  const loaded = await getAdminProductTypeById(fake, TYPE_CAMERA);
  assert.equal(loaded.productCount, 1);
  assert.equal(loaded.definitionCount, 1);
  const unused = await getAdminProductTypeById(fake, TYPE_UNUSED);
  assert.equal(unused.productCount, 0);
  assert.equal(unused.definitionCount, 0);
});

test("creating a product type refuses a duplicate slug in its category", async () => {
  const fake = seed();
  const refused = await createAdminProductType(fake, ADMIN_ID, {
    category_id: CAT_PHOTO,
    name: "Mirrorless again",
    slug: "mirrorless-camera",
    description: null,
    segment: null,
    sort_order: 0,
    is_active: true,
  });
  assert.equal(refused.ok, false);
  assert.match(refused.error, /already exists/);

  // The same slug in a different category is fine.
  const created = await createAdminProductType(fake, ADMIN_ID, {
    category_id: CAT_HOME,
    name: "Mirrorless camera",
    slug: "mirrorless-camera",
    description: null,
    segment: null,
    sort_order: 0,
    is_active: true,
  });
  assert.equal(created.ok, true);
  assert.equal(created.productType.category_id, CAT_HOME);
});

test("updating a product type keeps slug and category fixed", async () => {
  const fake = seed();
  const result = await updateAdminProductType(fake, ADMIN_ID, TYPE_LIGHT, {
    name: "Smart lights",
    description: "Bulbs and strips.",
    segment: "Home",
    sort_order: 2,
    is_active: false,
  });
  assert.equal(result.ok, true);
  assert.equal(result.productType.slug, "smart-light");
  assert.equal(result.productType.category_id, CAT_HOME);
  assert.equal(result.productType.is_active, false);
});

test("deleting a used product type is refused; an unused one deletes", async () => {
  const fake = seed();
  const refused = await deleteAdminProductType(fake, ADMIN_ID, TYPE_CAMERA);
  assert.equal(refused.ok, false);
  assert.match(refused.error, /product/);

  const deleted = await deleteAdminProductType(fake, ADMIN_ID, TYPE_UNUSED);
  assert.equal(deleted.ok, true);
  assert.equal(auditRowsFor(fake, "product_types").length, 1);
});

// ---------------------------------------------------------------------------
// Brands
// ---------------------------------------------------------------------------

test("brand list searches by name and slug", async () => {
  const fake = seed();
  const byName = await listAdminBrands(fake, { q: "acme" });
  assert.equal(byName.total, 1);
  assert.equal(byName.brands[0].slug, "acme");
  const all = await listAdminBrands(fake, {});
  assert.equal(all.total, 2);
});

test("brand detail carries its product count", async () => {
  const fake = seed();
  const used = await getAdminBrandById(fake, BRAND_USED);
  assert.equal(used.productCount, 1);
  const free = await getAdminBrandById(fake, BRAND_FREE);
  assert.equal(free.productCount, 0);
});

test("creating a brand refuses a duplicate slug and audits success", async () => {
  const fake = seed();
  const refused = await createAdminBrand(fake, ADMIN_ID, {
    name: "Acme again",
    slug: "acme",
    description: null,
    website_url: null,
    country_of_origin: null,
    is_active: true,
  });
  assert.equal(refused.ok, false);

  const created = await createAdminBrand(fake, ADMIN_ID, {
    name: "Newbrand",
    slug: "newbrand",
    description: "New.",
    website_url: "https://newbrand.example.test",
    country_of_origin: "DE",
    is_active: true,
  });
  assert.equal(created.ok, true);
  assert.equal(auditRowsFor(fake, "brands").length, 1);
  assert.equal(auditRowsFor(fake, "brands")[0].action, "insert");
});

test("deleting a brand with products is refused; a free one deletes", async () => {
  const fake = seed();
  const refused = await deleteAdminBrand(fake, ADMIN_ID, BRAND_USED);
  assert.equal(refused.ok, false);
  assert.match(refused.error, /product/);
  const deleted = await deleteAdminBrand(fake, ADMIN_ID, BRAND_FREE);
  assert.equal(deleted.ok, true);
  assert.equal(auditRowsFor(fake, "brands").length, 1);
});

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

test("taxonomy create schemas validate slugs and URLs", () => {
  assert.equal(
    adminCategoryCreateSchema.safeParse({
      name: "Test", slug: "Bad Slug!", short_name: null, description: null,
      icon_key: null, sort_order: 0, is_active: true,
    }).success,
    false,
  );
  assert.equal(
    adminCategoryCreateSchema.safeParse({
      name: "Test", slug: "test", short_name: null, description: null,
      icon_key: null, sort_order: 0, is_active: "on",
    }).success,
    true,
  );
  assert.equal(
    adminProductTypeCreateSchema.safeParse({
      category_id: "not-a-uuid", name: "T", slug: "t", description: null,
      segment: null, sort_order: 0, is_active: true,
    }).success,
    false,
  );
  assert.equal(
    adminBrandCreateSchema.safeParse({
      name: "B", slug: "b", description: null,
      website_url: "not-a-url", country_of_origin: null, is_active: true,
    }).success,
    false,
  );
  assert.equal(
    adminBrandCreateSchema.safeParse({
      name: "B", slug: "b", description: null, website_url: "",
      country_of_origin: null, is_active: true,
    }).success,
    true,
  );
});

test("taxonomy update schemas strip the immutable slug", () => {
  const parsed = adminCategoryUpdateSchema.safeParse({
    name: "Renamed",
    slug: "should-be-stripped",
    description: null,
    sort_order: 1,
    is_active: true,
  });
  assert.equal(parsed.success, true);
  assert.equal("slug" in parsed.data, false);
});
