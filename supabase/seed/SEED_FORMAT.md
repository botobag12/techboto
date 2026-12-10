# TechBoto — seed product JSON format (first data pass, 2026-12-10)

Read `supabase/seed/reference.json` (live data: 5 categories, 37 product
types, 120 specification definitions, 0 brands) and
`supabase/seed/companies.md` first. Use REAL type slugs and spec keys from
`reference.json` — never invent a key, slug or enum value.

## Output paths

- One JSON file per product:
  `supabase/seed/products/<category-slug>/<brand-slug>/<product-slug>.json`
- One primary image per product (downloaded file):
  `supabase/seed/product-images/<product-slug>.<ext>` (jpg/png/webp as served)
- A per-category report when done:
  `supabase/seed/products/<category-slug>/REPORT.md`

## Product types you may use (only these have spec definitions)

- photography: `mirrorless-camera`
- computer-accessories: `usb-c-hub`, `thunderbolt-dock`
- nas-storage: `nas-device`
- assistive-technology: `assistive-communication-device`, `specialist-input-device`
- smart-home: `smart-sensor`, `smart-switch`, `smart-hub`, `smart-controller`,
  `smart-lighting`, `home-automation-device`, `smart-security-accessory`

## JSON shape (all fields shown; omit a field only where noted)

```json
{
  "brand": {
    "name": "Canon",
    "slug": "canon",
    "country_of_origin": "JP",
    "website_url": "https://www.canon.com",
    "description": "Japanese manufacturer of cameras, lenses and imaging equipment."
  },
  "product": {
    "name": "EOS R6 Mark II",
    "slug": "canon-eos-r6-mark-ii",
    "model": "EOS R6 Mark II",
    "tagline": "Full-frame mirrorless camera with fast autofocus.",
    "description": "One or two ORIGINAL sentences. Never paste manufacturer marketing copy.",
    "category_slug": "photography",
    "product_type_slug": "mirrorless-camera",
    "release_date": "2022-11-01",
    "price_position": null
  },
  "specs": [
    {
      "key": "sensor_size",
      "value": "Full-frame",
      "display": "Full-frame",
      "source_title": "EOS R6 Mark II specifications",
      "source_url": "https://www.canon.com/.../specifications",
      "source_type": "manufacturer_spec_sheet",
      "accessed_at": "2026-12-10"
    }
  ],
  "sources": [
    {
      "source_type": "manufacturer_website",
      "title": "EOS R6 Mark II product page",
      "url": "https://www.canon.com/...",
      "publisher": "Canon",
      "accessed_at": "2026-12-10",
      "notes": ""
    }
  ],
  "price": {
    "merchant_name": "Canon",
    "merchant_url": "https://www.canon.com/...",
    "price": 2499.00,
    "currency": "USD",
    "collected_at": "2026-12-10T00:00:00Z",
    "source_type": "manual_entry",
    "permission_reference": "Manufacturer list price as published on canon.com"
  },
  "media": {
    "filename": "canon-eos-r6-mark-ii.jpg",
    "original_url": "https://...manufacturer CDN image URL...",
    "source_name": "Canon media resources",
    "licence": "Manufacturer media use",
    "licence_evidence_url": "https://.../terms-of-use (the page that permits or restricts media use)",
    "commercial_use_allowed": true,
    "attribution_required": false,
    "attribution_text": null,
    "alt_text": "Canon EOS R6 Mark II mirrorless camera, front three-quarter view",
    "caption": null
  }
}
```

## Field rules

- `brand.country_of_origin`: ISO 3166-1 alpha-2 code (JP, US, DE, ...).
- `brand.description`: one original sentence. Same brand repeated across
  products: keep the same name/slug/website/description in every file.
- `product.slug`: `<brand-slug>-<model-slug>`, lowercase, URL-safe, unique
  across the whole catalogue.
- `product.model`: the manufacturer model number/name exactly as published.
- `product.release_date`: include ONLY when verified from an official
  source; otherwise omit the field.
- `product.price_position`: always null in the seed (derived later).
- `specs`: use ONLY keys that exist in `reference.json` for this product
  type. `value` must match the definition's `data_type`:
  - `text` / `enum` / `date` → a string. Enum values must be one of the
    definition's `enum_values` exactly. Dates are `YYYY-MM-DD`.
  - `number` → a JSON number, in the definition's canonical unit.
  - `boolean` → true/false.
  - `list` → a JSON array of strings (or numbers if `list_element_type`
    is `number`).
  - `display`: optional human display string (e.g. value 24.2 with
    display "24.2 MP"). Omit if the raw value displays fine.
  - Every spec entry carries its own `source_title`, `source_url`,
    `source_type`, `accessed_at`. `source_type` is one of
    `manufacturer_spec_sheet | manufacturer_website | manual |
    press_release | licensed_provider | own_measurement`.
  - Fill as many of the type's definitions as the official spec sheet
    supports. A value you cannot verify is LEFT OUT — never guessed.
  - If a definition's enum has no matching value for the real product
    (e.g. the real value is not in the allowed list), leave that spec
    out and note it in your report — do NOT force a wrong value.
- `sources`: at least one row per product. Spec sources are also listed
  here (the generator links each spec to its source by matching URL).
  Keep one row per distinct URL.
- `price`: include ONLY if the manufacturer publishes a list price on
  its own site. `currency` is a 3-letter uppercase ISO code.
  `source_type` is always `manual_entry` for manufacturer list prices.
  Omit the whole `price` object (or set it to null) when no list price
  is published. NEVER use a retailer price.
- `media`: ONE primary image per product, or null if none is legitimate.
  - Download the file to `supabase/seed/product-images/<product-slug>.<ext>`
    with curl from the manufacturer CDN URL. Prefer the standard
    product-page image (front/three-quarter view). Keep files web-sized;
    note any file over 1 MB in your report.
  - `commercial_use_allowed`: `true` ONLY where the manufacturer's
    terms page clearly permits use of its media on a product comparison
    platform. If the terms are unclear, silent, or restrict use to
    press/editorial only, set it to `null` (unknown) and still record
    the `licence_evidence_url` (the terms page you checked). A null
    image is NOT set as the product's primary image — the page shows
    the placeholder instead.
  - `licence_evidence_url` is required whenever `commercial_use_allowed`
    is true (the database CHECK enforces this).
  - Never use retailer images, social media images, search-result
    images, or AI images as a product photo. If no legitimate photo is
    available, set `media` to null and say so in your report.
  - `alt_text` is required for every media row.

## Hard rules (non-negotiable)

1. Official manufacturer websites / spec sheets / manuals / press
   releases ONLY. Never copy spec data from comparison sites.
2. Never invent, estimate or interpolate a spec value. Unverified =
   left out ("No data" on the page).
3. Products must be currently sold (not discontinued). Check the
   manufacturer's current product pages.
4. Write original descriptions; do not paste manufacturer marketing copy.
5. Respect robots/terms; skip pages that are blocked. Record every skip
   in your report with the reason.
6. Do NOT write to the database, run migrations, or touch the dashboard.
   JSON + image files only. Do NOT edit code outside your seed files.
