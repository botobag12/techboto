# TechBoto Smart Home — media and brand-logo audit + lawful image plan (2026-12-21)

Status: **plan + data/config/SQL for review only.** Nothing downloaded,
nothing applied to a database, nothing deployed or pushed. Branch:
`restructure-smart-home`. Companion files:
`src/lib/smart-home-media.js`,
`supabase/migrations/0020_smart_home_media_assignment.sql`,
`supabase/seed/smart-home-media-review.sql`.

## Audit findings

### Schema (Supabase)

1. `public.product_media` (migration 0004) is a good audit registry:
   `media_type` (`product_photo|lifestyle|logo|diagram|editorial`),
   `storage_path`, `original_url`, `alt_text` (required), `caption`,
   `source_name`, `creator`, `licence`, `attribution_required/text`,
   `licence_verified_at`, `is_ai_generated`, `licence_evidence_url`,
   `permission_reference`, `commercial_use_allowed` (true/false/NULL =
   unknown, never yes), expiry/review fields. Evidence CHECK: a
   commercial-use claim needs an evidence URL or permission reference.
2. Assignment points exist for the top level only:
   `categories.image_id`, `brands.logo_media_id`,
   `products.primary_media_id` (FKs added in 0004, `ON DELETE SET NULL`).
   **There is nowhere to assign a subcategory image:** the 11 smart-home
   subcategories are `product_types` (see `SMART_HOME_TYPES` in
   `src/lib/smart-home.js`), and neither `product_types.image_id` nor
   `product_media.product_type_id` exists. Migration 0018 (review only)
   adds both, plus `width_px`/`height_px`.
3. **RLS exposure:** `product_media_public_read` (0009) makes any media
   row for a published product, active brand or active category publicly
   readable — regardless of `commercial_use_allowed`,
   `licence_verified_at` or `is_ai_generated`. Therefore candidate /
   unverified media must never be inserted, even as "draft": there is no
   draft state. A future reviewed policy should also require
   `commercial_use_allowed = true AND licence_verified_at IS NOT NULL`
   (check live rows first; do not bundle blindly with 0018).
4. No DB guard stops `is_ai_generated = true` with
   `media_type = 'product_photo'`, or a `logo` row with no brand.
   0018 adds both as `NOT VALID` checks to validate after an audit query.
5. Storage: no bucket exists yet; `supabase/storage/product-media-bucket.sql`
   is a draft awaiting the owner's public-vs-signed-read decision.
   `productImageSrc()` (`src/lib/products/media.js`) therefore serves
   only the filename under `/images/products/` — it cannot represent
   category, subcategory or logo paths, and it ignores folders, so
   same-named files would collide.

### UI

6. Brand logos are **not rendered anywhere**: `BRAND_COLUMNS`
   (`src/lib/products/queries.js`) does not select `logo_media_id`, and
   the brands index, brand page and homepage brand cards all show an
   initial-letter tile. That tile is the lawful fallback until a logo
   is acquired and verified; keep it.
7. Category imagery is a hard-coded map with one entry
   (`src/lib/categories/images.js`: smart-home → Pexels photo, see
   below). Homepage/category cards for the 11 subcategories are
   text-only; the category page hero uses that one image;
   `/brands` and `/categories` banners reuse the AI-generated
   `categories.webp` banner (decorative, empty alt — consistent with
   IMAGE_AND_DATA_SOURCES.md §10).
8. Product images: cards/detail show the embedded primary media or the
   neutral "Product image not yet available" placeholder — correct.
   But neither `productCardImage()` nor the product page checks
   `commercial_use_allowed` (the card query does not even select it);
   licensing relies entirely on the publish gate. Add the check when
   wiring media (select the field, treat non-true as no image).
9. Sanity (`post`, `guide`, `questionGuide`): `featuredImage` and body
   images have hotspot only — no alt, credit, licence or AI-label
   fields in schema. Provenance for editorial images therefore lives
   only in docs. Add `alt`, `credit`, `licence`, `isIllustration`
   subfields before scaling guide imagery (not done here; schema change
   needs its own review).
10. `next.config.mjs` allows no remote image hosts; all imagery is
    local files or plain `<img>`. Keep it that way: download once,
    serve locally, never hotlink Unsplash/manufacturer URLs.

### Existing verified asset

- `public/images/categories/smart-home.jpg` — Pexels photo 4790266,
  Pexels License, verified 2026-12-10
  (`public/images/categories/README.md`, IMAGE_AND_DATA_SOURCES.md §8).
  It is the homepage hero/OG image and category thumbnail. Creator name
  was not recorded — fill it in when next verified. The seed-review SQL
  registers this one image in `product_media` and assigns
  `categories.image_id` only where currently null.

## Lawful image plan

### A. Generic subcategory images (Unsplash candidates)

Unsplash License (evidence: https://unsplash.com/license): free
commercial use, no attribution required, no selling unmodified, no
compiling a competing service. It covers the photographer's copyright
only — **not** trademarks/logos/brands, recognisable people or artwork
visible in the photo, and Unsplash+ photos are under separate paid
terms. So every candidate needs a full-size logo/person/artwork check
and a free-vs-Plus check on Unsplash itself.

unsplash.com is policy-blocked from this environment (same limitation
recorded 2026-12-10), so **no candidate could be verified at source
and nothing was downloaded.** `src/lib/smart-home-media.js` lists one
candidate per subcategory (creator + photo ID from the
`creator-photoId-unsplash` filename convention, secondary page where
found, alt text, risks), all `candidate_unverified`,
`publishable: false`, `commercialUseAllowed: null`. Highlights:
lighting (Jakub Zerdzicki `POjPlQ8STls`), security camera (Alan J.
Hendry `knt4zd8hpb0`), smart lock (Ardian Pranomo `6yBWdCw0loM`),
hub (Mohamed Nohassi `_vS6xws1T1I`), switch/plug (A Chosen Soul
`KGB7PF1fs1g`), controller (James Yarema `nz7z0rNdvyI` — screen-UI
check), automation panel (Mohamed Nohassi `YyYr3Mxmeck`), security
accessory (Rishabh Varshney `bt41lw9i6Kc`). Thermostat (Dan Lefebvre
`RFAHj4tI37Y`) is recognisably a specific product family — prefer the
illustration. Smart-appliance candidate is rejected as found (legible
appliance brand). No suitable sensor candidate was found. Remote-control
candidates found carried streaming-service / TV-brand buttons —
rejected on sight; that is the expected failure mode, not an exception.

To publish one: verify on Unsplash (free, photographer, photo page),
full-size rights check, download from Unsplash only, store under
`public/images/smart-home/<type-slug>.jpg` (or Storage once decided),
credit photographer in caption, insert one `product_media` row
(`media_type='editorial'`, `product_type_id` after 0018,
`commercial_use_allowed=true` with evidence), assign
`product_types.image_id`, then flip the config entry to publishable.
Never use a generic photo as a product photo; never repeat an image
across subcategories.

### B. Generated illustrative fallback

For `smart-sensor` and `smart-appliance` (and optionally thermostat /
controller): flat vector illustration, navy/white/light-grey, no text,
logos, faces or identifiable product design, unique per subcategory.
Record `is_ai_generated=true`, `media_type='editorial'` (never
`product_photo`, never `logo`), caption "Illustration — not a product
photo." Prompts are in the config. Not generated in this pass — generate
only when the subcategory cards are wired, and inspect full-size.

### C. Brand logos (39 brands: Wave 1 + Tier 1)

No logo acquired. Per-brand plan (slug, name, official site copied from
the seed SQL, alt, fallback) is in `BRAND_LOGO_PLAN` in the config.
Rules: source only from the brand's official press/media/trademark
resources reached from its official site; record exact source and terms
URLs; nominative identification only — small, unaltered, contain-fit on
white/transparent beside the brand name, no endorsement, removed
promptly on objection (IMAGE_AND_DATA_SOURCES.md §2.4). Confirm
parent-vs-product-line mark first (Amazon Echo, Apple HomePod, Samsung
SmartThings, Philips Hue, Google Nest, Tapo, Honeywell Home, Eve
Systems). Where terms forbid this use or are unclear — expect this for
Apple, Amazon and Google — keep the initial-letter tile / plain text
name; that is always acceptable and is the current UI. Never take a
logo from image search, Wikipedia, a retailer or a favicon scrape, and
never generate/redraw one. Assignment: one `product_media` row
(`media_type='logo'`, `brand_id`, evidence + permission reference),
then `brands.logo_media_id`; UI must select and render it with the
tile as fallback (not wired here).

## What was implemented (review only)

- `src/lib/smart-home-media.js` — verified existing image, 11
  subcategory candidates, generated-fallback spec/prompts, 39-brand
  logo plan. Pure data, not imported by any page.
- `supabase/migrations/0020_smart_home_media_assignment.sql` —
  additive: `product_types.image_id`, `product_media.product_type_id`,
  `width_px`, `height_px`, indexes, two `NOT VALID` guard checks.
  No data change, no RLS change.
- `supabase/seed/smart-home-media-review.sql` — idempotent; registers
  only the verified Pexels category image and assigns it where null;
  verification queries; commented logo-insert template. Inserts no
  candidate, logo or AI row.
- This plan; pointer added to IMAGE_AND_DATA_SOURCES.md §14.

## Run order (owner, after review — nothing run by Muse)

1. Review this plan and the config; decide Storage public-vs-signed.
2. `0017` (already prepared) → brand seeds → `0018` → media seed.
3. Validate the two `NOT VALID` checks after their audit queries.
4. Verify/download Unsplash candidates one by one (above), or generate
   fallbacks; acquire logos brand by brand. Wire UI last, with the
   `commercial_use_allowed` gate and tile/placeholder fallbacks intact.

## Caveats

- Candidate creators/IDs come from filenames on secondary sites; they
  are leads, not provenance. Nothing here is legal advice; trademark
  nominative-use and Unsplash terms should be re-read at acquisition.
- Not verified: live DB contents (existing media rows, logo_media_id
  values), Sanity asset provenance, or the Pexels creator name.
- Code was audited by reading only; no build/test/git command was run
  inside the repo in this pass, and the new config is not imported, so
  no page behaviour changes.
