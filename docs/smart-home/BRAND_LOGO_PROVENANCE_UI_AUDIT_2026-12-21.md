# Brand logos, illustrative labels and provenance — UI/API audit (2026-12-21)

Branch `restructure-smart-home`. Nothing was published, seeded, deployed or
pushed in this pass. Companion: `MEDIA_AND_LOGO_PLAN_2026-12-21.md` (which
logos/images may lawfully be acquired); this document is the rendering,
API and publish-gate side.

## Findings (before this pass)

1. **Brand logos existed in the schema but were never shown.**
   `brands.logo_media_id` (FK to `product_media`, migration 0002/0004) was
   not selected by `BRAND_COLUMNS`, not embedded, not in the API summary,
   and both `/brands` and `/brands/[slug]` rendered an initial-letter tile.
2. **Product provenance was dropped before the UI.** The
   `primary_media` embed selected only
   `storage_path, alt_text, caption, attribution_required, attribution_text`
   — `is_ai_generated`, `source_name`, `licence` and
   `commercial_use_allowed` never reached the card, even though
   `fetchPrimaryMedia` (detail page) selected them.
3. **Attribution was computed but never rendered on cards.**
   `productCardImage` returned `attributionText`; `ProductCard` ignored it.
   The detail page showed attribution only, with no source/licence line
   and no illustrative label; its alt fallback called every image a
   "product photo", including an AI one.
4. **API summaries carried no image at all** (`brandSummary`,
   `productSummary` in `src/lib/smart-home.js`), so `/api/v1/brands` and
   `/api/v1/products` could not show a logo, an image, or its provenance.
5. **`productImageSrc` flattened every path** to
   `/images/products/<filename>`, so a logo path could not be represented.
6. **Publish gate had three legs only** (verified, ≥1 source, primary
   image commercially licensed or override+reason). It did not refuse an
   AI-generated primary image (editorial policy: AI is never a product
   photograph) or a required attribution with no text to display.
7. **RLS trap (migration 0009):** `product_media` is publicly readable
   when its `brand_id`/`category_id` is active or its product is
   published, regardless of licence status. Unverified logo rows must
   therefore never be inserted "to prepare"; and a logo row whose
   `brand_id` is null is invisible to the public embed even when
   `brands.logo_media_id` points at it.

## Changes prepared (uncommitted, for review)

- `src/lib/products/media.js` — `mediaDisplay`, `mediaProvenanceText`
  (required attribution first, else `Image: <source> · <licence>`, else
  null — never invented), `ILLUSTRATIVE_IMAGE_LABEL`
  ("Illustrative image — not a product photograph"), honest AI alt text,
  `brandLogoImage` (logo shown only when `media_type='logo'`,
  `commercial_use_allowed === true` — which the DB only allows with
  licence evidence or a permission reference — and not AI-generated),
  and folder-aware `productImageSrc`
  (`brands/<slug>/<file>` → `/images/brands/<file>`; product paths
  unchanged).
- `src/lib/products/queries.js` — brand and product queries embed
  `logo_media` with its licence/provenance fields; the product
  `primary_media` embed now carries source/licence/AI/licence-status.
- `src/components/products/BrandLogo.js` (new) — real logo,
  contain-fit on white, never cropped; initial-letter tile fallback.
  Used on `/brands`, `/brands/[slug]` (with provenance caption) and as a
  small chip beside the brand name on every `ProductCard`.
- `src/components/products/ImageProvenance.js` (new) — illustrative
  label, caption and provenance under the image. Used on cards, the
  product detail page and the brand profile. Cards and detail also get
  an "Illustrative image" badge over AI images.
- `src/lib/smart-home.js` — API summaries now include
  `logo` / `brandLogo` / `image` with `src`, `alt`, `isIllustrative`,
  `illustrativeLabel`, `caption`, `provenanceText` (null when there is
  no licensed logo / no image). Still no exact price.
- Publish gate (`src/lib/admin/publish-gate.js` + admin checklist in
  `ProductActions.js`) — two new legs: AI-generated primary image is
  refused (licence override cannot bypass it); required attribution
  with empty text is refused.
- `src/sanity/schemas/questionGuide.js` — featured and body images gain
  `alt` (required), `caption`, `credit` (provenance) and
  `isIllustrative` fields; `EditorialCard` renders the illustrative
  label/credit when present. Additive only; existing drafts untouched.
- Tests: `tests/product-media.test.js`, `tests/publish-gate.test.js`,
  `tests/smart-home.test.js` cover the above.

## Sanity questionGuide drafts (read-only check, 2026-12-21)

Via `custom.sanity-techboto` helper, `raw` perspective: **6 drafts,
0 published.**

| Slug | Sources | FAQs | Body blocks | Featured image |
|---|---|---|---|---|
| do-you-need-a-smart-home-hub | 4 | 3 | 13 | yes |
| will-a-smart-lock-fit-my-door-uk-us | 3 | 3 | 12 | yes |
| no-neutral-wire-smart-switch-uk-us | 3 | 3 | 11 | yes |
| smart-camera-no-subscription-local-storage | 3 | 3 | 15 | yes |
| smart-thermostat-boiler-hvac-compatibility | 4 | 3 | 17 | yes |
| matter-thread-zigbee-z-wave-which-to-choose | 3 | 3 | 15 | yes |

All six: title, slug, question, intent, answer-first recommendation,
problem, evidence, SEO title/description and `lastVerifiedAt`
(2026-12-21) present; `countryTargeting` = international (backend only).
Gaps on all six: `publishedAt` null, `ourPickProductSlug` and
`relatedProductSlugs`/`relatedBrandSlugs` null, and the featured image
asset has **no alt text, description or credit line** (1600×900 PNG,
`techboto-…-v2.png` naming suggests generated illustrative artwork —
unconfirmed in the data).

**Publishing a questionGuide today would surface nowhere:** there is no
GROQ query, route, listing or sitemap entry for `questionGuide`, and
`/guides` + `/blog` currently return 404 in the restructure. A route
(e.g. `/guides/[slug]` reading questionGuide), listing, sitemap entry,
internal links from brand/product pages, and image alt/credit/
`isIllustrative` values are all required before any publish.

## Publish-gate requirements (checklist)

Product (enforced in code): verified; ≥1 recorded source; primary image
commercially licensed (evidence/permission on the media row) or explicit
override with recorded, audit-logged reason; primary image not
AI-generated; required attribution text present. Still manual: licence
expiry/review-due dates, brand-logo licence (no gate leg — the UI simply
refuses to show an unconfirmed logo), spec/compatibility completeness.

Brand logo (data, per logo): official press/media/trademark source only;
`product_media` row with `media_type='logo'`, `brand_id` set (RLS),
`source_name`, `licence`, evidence URL or permission reference,
`commercial_use_allowed=true`, `is_ai_generated=false`, alt
"<Brand> logo"; file in `public/images/brands/` with a unique filename
and `storage_path` `brands/<brand-slug>/<file>`; then
`brands.logo_media_id`. Until then the initial tile is correct.

Question guide (before Rahat publishes): route/listing/sitemap built;
featured image alt + credit + `isIllustrative` set honestly;
`publishedAt` set (staggered, never future); related product/brand
slugs filled only with products/brands that are actually published;
sources re-checked; country targeting stays backend-only.

## Not verified

- The nested PostgREST embed (`brands ( …, logo_media:product_media!brands_logo_media_id_fk … )`
  inside the product query) against the live database — no DB access was
  used in this pass. Verify with one read-only query before deploy; if
  it errors, drop the logo from the product embed (brand pages and the
  brands API keep working) rather than shipping a broken catalogue.
- Whether any live brand already has `logo_media_id` set, and whether
  the six featured images are AI-generated (naming suggests yes).
- Visual check in a browser (build passes; no live/preview check done).
