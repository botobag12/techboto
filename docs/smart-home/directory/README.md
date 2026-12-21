# Worldwide smart-home directory architecture

Status: implemented on `restructure-smart-home` as code + migration
draft. **Nothing applied, deployed, pushed or published.** Discovery
is off by default.

## The three tiers

| Tier | Where it lives | Public? | Indexable / sitemap? | How it gets there |
|---|---|---|---|---|
| Staging | `directory_staging_candidates` (migration 0019) | No — no anon grant/policy | No | Free-API discovery or manual entry |
| Basic | `directory_basic_listings` | Yes, source-labelled | **Never** — `is_indexable` is generated `false`; code also excludes it | Named human approval only |
| Detailed | Sanity `brandProfile`/`productProfile` + Supabase catalogue | Yes | Yes | Human research vs official sources; Sanity publish + existing Supabase publish gate |

There is no auto-publish path at any tier: the quality gate only
recommends, the staging state machine refuses public transitions
from a system actor, and the database CHECK constraints require a
named human approver + timestamp for public states.

## Flow

```
free APIs / registries ──► adapters (allowlist, pacing, 429 hard-stop)
                              │ raw records
                              ▼
                        normalize.js ──► identity key / de-dupe / merge
                              │
                              ▼
                        quality-gate.js ──► reject | quarantine |
                              │             basic-candidate | detailed-candidate
                              ▼
                   staging (private, provenance kept)
                              │ human review
              ┌───────────────┴────────────────┐
              ▼                                ▼
     basic listing (noindex)        detailed research
     source-labelled                ├─ Sanity draft → Rahat publishes
                                    └─ Supabase draft → publish gate
                              │
                              ▼
              join.js / service.js ──► /api/v1/directory/…
                                    └─► brand/product pages (integration below)
```

## Join rules (join.js)

- **Slug is the only join key** across Sanity, Supabase and basic
  listings. A slug mismatch never silently merges.
- **Structured facts** (specs, verification, relative price
  position) come from Supabase only. Sanity prose explains; it
  never overrides, and never states a price or a verdict.
- **Editorial** (summary, body, history, SEO) comes from the Sanity
  detailed profile, falling back to Supabase description, then the
  basic-listing summary.
- **Compatibility** is the existing deterministic engine over
  verified Supabase specs. The directory API returns `unknown`
  with checkable features until a user setup is POSTed; ecosystem
  labels (Matter, Zigbee…) are descriptive, never a verdict.
  Missing information is never compatible; a mandatory failure is
  incompatible; major missing data means do not recommend.
- **Worldwide model:** ISO alpha-2 country codes for
  served/available; regional variants (model, voltage, plug,
  Z-Wave frequency region) are explicit records. Blank country data
  means "not verified", never an implied worldwide claim. Country
  is a filter, not part of the slug, so one brand/product keeps one
  canonical URL: `/brands/[slug]`, `/products/[slug]`.

## No-code detailed publishing

1. Research against official manufacturer/standards sources.
2. Create the Supabase brand/product as draft (existing admin),
   verify specs, pass the existing publish gate.
3. Create a `brandProfile`/`productProfile` in Sanity Studio with
   the **same slug**, summary, body, sources (≥1 official —
   enforced), `lastVerifiedAt`. Save as draft for Rahat.
4. Rahat publishes in Studio. The join picks it up on the next
   ISR/API cache window — no code change, no redeploy.
5. If a basic listing existed for that slug, mark it `graduated`
   (same slug) so the detailed page replaces it at the same URL.

## API

- `GET /api/v1/directory/health` — tier/auto-publish status and
  enabled discovery sources. No public counts.
- `GET /api/v1/directory/categories` — dynamic taxonomy: Sanity
  `smartHomeCategory` documents merged over the seed types
  (also served at `/api/v1/categories`).
- `GET /api/v1/directory/brands` — integrated brand list
  (Supabase catalogue joined with Sanity `brandProfile` by slug).
- `GET /api/v1/directory/products?q=&type=&brand=` — integrated
  product list (Supabase published joined with Sanity
  `productProfile` by slug; specs/compatibility stay Supabase).
- `GET /api/v1/directory/brands/[slug]` — joined brand (+ products).
- `GET /api/v1/directory/products/[slug]` — joined product, specs,
  sources, compatibility summary (`unknown` without a setup).
- `POST /api/v1/directory/products/[slug]` `{ deviceSpecs }` — same
  product with the deterministic verdict for that setup; nothing stored.

Basic-tier responses carry `x-robots-tag: noindex`. Exact prices
never leave the backend; only the relative `pricePosition` tag.

## Page integration (for the brand/product page owners)

Existing `/brands/[slug]` and `/products/[slug]` pages were under
active work by other agents and were deliberately not edited here.
To consume the join, call `getDirectoryBrand(slug)` /
`getDirectoryProduct(slug)` from `src/lib/directory/service.js`,
render `tier` labelling for basic listings, set
`robots: { index: joined.indexable }`, and add
`directorySitemapEntries(...)` output (detailed only) to the
sitemap. Until then the API above is the live join surface and
basic listings are not rendered as pages.

## Files

- `src/lib/directory/config.js` — sources, licences, thresholds, flags
- `src/lib/directory/normalize.js` — canonical candidate, de-dupe, merge
- `src/lib/directory/quality-gate.js` — scoring + recommendation
- `src/lib/directory/staging.js` — state machine, no-auto-publish
- `src/lib/directory/adapters.js` — guarded fetch + source parsers
- `src/lib/directory/sanity-queries.js` — GROQ builders
- `src/lib/directory/join.js` — precedence, visibility, compatibility
- `src/lib/directory/service.js` — server joins (Supabase+Sanity+basic)
- `src/sanity/schemas/{brandProfile,productProfile,smartHomeCategory,directoryFields}.js`
- `supabase/migrations/0019_directory_discovery_staging.sql`,
  `0021_catalogue_completeness_variants.sql` (drafts, review before applying)
- `tests/directory-*.test.js`
