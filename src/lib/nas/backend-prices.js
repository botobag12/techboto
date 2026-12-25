/**
 * GENERATED backend-only NAS price records — do not edit by hand,
 * and NEVER import this module from client or public catalogue code.
 *
 * Source of truth: the `price` object in
 * supabase/seed/products/nas-storage/<brand>/<product>.json
 * (manufacturer list price on the manufacturer's own site only,
 * collected 2026-12-10; 8 of 16 products have one, the rest publish
 * no manufacturer list price). Regenerate from that JSON whenever
 * the seed changes.
 *
 * Exact prices are backend-only (PROJECT_REQUIREMENTS.md): this
 * module is deliberately separate from ./catalogue.js and
 * ./seed-data.js so importing the public NAS catalogue cannot bundle
 * an amount into a public page. Server code may feed these records
 * into the relative ranking in src/lib/compare/pricing.js and render
 * only the resulting position/bar width. Prices are stale seed
 * evidence — revalidation is pending, so re-check against the
 * manufacturer before relying on a ranking.
 */

export const NAS_SEED_PRICE_ROWS = [
  {
    "productSlug": "asustor-as6704t-v2",
    "brandSlug": "asustor",
    "collected_at": "2026-12-10T00:00:00Z",
    "currency": "USD",
    "merchant_name": "ASUSTOR",
    "merchant_url": "https://www.asustor.com/en/news/news_detail?id=35321",
    "permission_reference": "Manufacturer MSRP as published in ASUSTOR's official launch press release",
    "price": 619.99,
    "source_type": "manual_entry"
  },
  {
    "productSlug": "asustor-as6806t",
    "brandSlug": "asustor",
    "collected_at": "2026-12-10T00:00:00Z",
    "currency": "USD",
    "merchant_name": "ASUSTOR",
    "merchant_url": "https://www.asustor.com/news/news_detail?id=33026",
    "permission_reference": "Manufacturer MSRP as published in ASUSTOR's official launch press release",
    "price": 1499,
    "source_type": "manual_entry"
  },
  {
    "productSlug": "terramaster-f4-424-pro",
    "brandSlug": "terramaster",
    "collected_at": "2026-12-10T00:00:00Z",
    "currency": "USD",
    "merchant_name": "TerraMaster",
    "merchant_url": "https://www.terra-master.com/products/f4-424-pro",
    "permission_reference": "Manufacturer list price as published on terra-master.com (32 GB variant; the 16 GB variant is listed at $759.99)",
    "price": 773.99,
    "source_type": "manual_entry"
  },
  {
    "productSlug": "terramaster-f6-424",
    "brandSlug": "terramaster",
    "collected_at": "2026-12-10T00:00:00Z",
    "currency": "USD",
    "merchant_name": "TerraMaster",
    "merchant_url": "https://www.terra-master.com/products/f6-424",
    "permission_reference": "Manufacturer list price as published on terra-master.com",
    "price": 699.99,
    "source_type": "manual_entry"
  },
  {
    "productSlug": "ugreen-dxp4800-plus",
    "brandSlug": "ugreen",
    "collected_at": "2026-12-10T00:00:00Z",
    "currency": "EUR",
    "merchant_name": "UGREEN",
    "merchant_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp4800-plus-nas-storage",
    "permission_reference": "Manufacturer list price as published on UGREEN's own EU store (list price EUR 729.99)",
    "price": 599.99,
    "source_type": "manual_entry"
  },
  {
    "productSlug": "ugreen-dxp8800-plus",
    "brandSlug": "ugreen",
    "collected_at": "2026-12-10T00:00:00Z",
    "currency": "EUR",
    "merchant_name": "UGREEN",
    "merchant_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp8800-plus-nas-storage",
    "permission_reference": "Manufacturer list price as published on UGREEN's own EU store (list price EUR 1,509.99; US store lists USD 1,207.99 / USD 1,509.99)",
    "price": 1049.99,
    "source_type": "manual_entry"
  },
  {
    "productSlug": "zimacube-2-pro",
    "brandSlug": "zimacube",
    "collected_at": "2026-12-10T00:00:00Z",
    "currency": "USD",
    "merchant_name": "Zima Store",
    "merchant_url": "https://shop.zimaspace.com/products/zimacube-2-personal-cloud-nas",
    "permission_reference": "Manufacturer list price as published on shop.zimaspace.com (Pro configuration, verified via the store's own products.json on 2026-12-10)",
    "price": 1299,
    "source_type": "manual_entry"
  },
  {
    "productSlug": "zimacube-2-standard",
    "brandSlug": "zimacube",
    "collected_at": "2026-12-10T00:00:00Z",
    "currency": "USD",
    "merchant_name": "Zima Store",
    "merchant_url": "https://shop.zimaspace.com/products/zimacube-2-personal-cloud-nas",
    "permission_reference": "Manufacturer list price as published on shop.zimaspace.com (Standard configuration, verified via the store's own products.json on 2026-12-10)",
    "price": 799,
    "source_type": "manual_entry"
  }
];


/**
 * Backend price records in the shape server ranking code consumes
 * ({ productId, amount, currency }, productId = seed product slug),
 * with the seed provenance kept alongside. Backend only.
 */
export const NAS_BACKEND_PRICE_RECORDS = NAS_SEED_PRICE_ROWS.map((row) => ({
  productId: row.productSlug,
  productSlug: row.productSlug,
  brandSlug: row.brandSlug,
  amount: row.price,
  currency: row.currency,
  merchantName: row.merchant_name,
  merchantUrl: row.merchant_url,
  collectedAt: row.collected_at,
  sourceType: row.source_type,
  permissionReference: row.permission_reference,
  backendOnly: true,
  revalidationPending: true,
}));

/**
 * Latest (only) seed price per requested product slug, in request
 * order, mirroring getLatestProductPrices(): amount/currency are
 * null where the manufacturer publishes no list price — never
 * guessed and never treated as cheapest. Backend only: feed the
 * result into rankProductPrices() server-side and render only
 * relative positions.
 * @param {string[]} productSlugs
 * @returns {Array<{productId: string, amount: number|null, currency: string|null}>}
 */
export function getNasBackendPrices(productSlugs) {
  const bySlug = new Map(
    NAS_BACKEND_PRICE_RECORDS.map((record) => [record.productSlug, record]),
  );
  return [...new Set((productSlugs ?? []).filter(Boolean))].map((slug) => {
    const record = bySlug.get(slug);
    return {
      productId: slug,
      amount: record ? record.amount : null,
      currency: record ? record.currency : null,
    };
  });
}
