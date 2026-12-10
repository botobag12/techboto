# TechBoto — Implementation Progress

Progress log, updated at the end of each phase (and whenever a phase's scope changes). A phase is complete only when its exit criteria are met and verified — an interface existing does not make a feature complete.

## Schema v2 (2026-12-09) — architecture approved, schema revised before migrations

- [x] Architecture approved by the owner (2026-12-09) with no further recommendations beyond the eight schema improvements below; direction retained (shared product model, typed specs, source tracking, compatibility rules, Supabase RLS, migration structure)
- [x] DATABASE_SCHEMA.md revised to v2 (see the changelog at the top of that document): (1) composite-FK category integrity, (2) spec validation trigger + Zod contract, (3) `product_verification_history`, (4) immutable rule versions + frozen snapshots, (5) `saved_comparison_items` junction table, (6) `admin_audit_log`, (7) media licensing evidence columns + publish gate, (8) compatibility privacy (no PII, 256-bit token, `SECURITY DEFINER` lookup)
- [x] Knock-on doc updates applied: ARCHITECTURE.md decisions D1–D7 marked approved, D8–D15 recorded; COMPATIBILITY_ENGINE.md, SECURITY.md and API_DOCUMENTATION.md updated for versioning, privacy, audit log and the new endpoints
- [x] **Migrations drafted for owner review (2026-12-09)** — all 12 files in `supabase/migrations/` (0001_enable_extensions through 0012_seed_spec_definitions), generated from DATABASE_SCHEMA.md v2 and syntax-checked with a PostgreSQL parser (pglast). **NOT applied anywhere** — no TechBoto Supabase project exists yet, and applying needs the owner's separate approval. File list: 0001 extensions + set_updated_at helper; 0002 categories/brands/product_types; 0003 products/specs (composite FK, validation trigger); 0004 sources/media/relationships; 0005 compatibility rules + checks (versioning, token lookup); 0006 user_accounts/device_profiles/saved_comparisons/items; 0007 price_records/reported_data_issues; 0008 audit log + verification history + triggers; 0009 RLS policies; 0010 indexes/search; 0011 seed categories + product types (5 + 37); 0012 seed spec definitions (120 rows).

## Phase 0 — Project initiation (complete, 2026-12-09)

- [x] Full project specification received from the owner (2026-12-09)
- [x] GitHub repository `botobag12/techboto` created (private) and cloned
- [x] Design reference (versus.com) studied — UX patterns noted in ARCHITECTURE.md §6; no branding, assets, text or layouts copied
- [x] Architecture proposal drafted (this document set) for owner approval:
  - README.md, PROJECT_REQUIREMENTS.md, ARCHITECTURE.md, DATABASE_SCHEMA.md, COMPATIBILITY_ENGINE.md, SECURITY.md, IMAGE_AND_DATA_SOURCES.md, DEPLOYMENT.md, API_DOCUMENTATION.md, IMPLEMENTATION_PROGRESS.md
- [x] Missing permissions/credentials identified (see below)

**Tests performed:** none yet (documents only). **Tests passed/failed:** n/a.
**Remaining issues:** owner approval of this architecture; Supabase/Sanity/Vercel credentials outstanding.
**Decisions needed:** repository visibility (private now — flip to public only on owner decision); Supabase and Sanity project setup; product data sourcing approach.

## Phase 1 — Project foundation (complete, 2026-12-09)

Exit criteria: Next.js app runs locally; Tailwind + design tokens live; folder structure in place; Supabase and Sanity clients connected; design system components built; documentation current.

- [x] Initialise Next.js (App Router, JavaScript) + Tailwind CSS — Next.js 16.5.1, React 19.3.1, Tailwind CSS v3.4 (per ARCHITECTURE.md §3 `tailwind.config.js` + `postcss.config.js`), system font stack (no external font dependency at runtime). Scaffolded with `create-next-app` into a temp dir and copied in (the repo was non-empty); the scaffold's `cacheComponents`/`partialPrefetching` flags were removed for the classic segment-config behaviour (`revalidate = 3600`).
- [x] Project structure per ARCHITECTURE.md §3 — `src/app`, `src/components/{ui,layout,compatibility}`, `src/lib/{supabase,sanity,products,utils}`, `src/sanity/schemas`, `public/images/{brand,categories}`, `supabase/migrations`.
- [x] `.env.example`, `.gitignore`, `.nvmrc` (Node 24), ESLint config (Next.js core-web-vitals + `eslint-plugin-jsdoc` recommended, with per-tag prose-description rules off — types and tag presence are the discipline)
- [x] Supabase clients (`client.js` browser/anon, `server.js` server/anon + cookies via `@supabase/ssr`, `admin.js` service-role with server-only guard) + `src/lib/products/queries.js` (categories, product types, spec definitions, published products; column lists verified against the live database) + Zod validation schemas (`src/lib/utils/validation.js`: search, report-issue, compatibility-check input). All clients fail lazily with a clear message when env vars are missing, so the app builds and renders without `.env.local`.
- [x] Sanity client + GROQ queries (`src/lib/sanity/`) and schemas for guide / category intro / methodology / help page (`src/sanity/schemas/`), Studio config (`src/sanity/sanity.config.js`, root re-export for the CLI, `npm run sanity`). **Live connection pending: no Sanity project exists yet — the project must be created and `NEXT_PUBLIC_SANITY_PROJECT_ID` set before the Studio or editorial reads work.**
- [x] Design system: tokens (navy `#0F2D5C`, grey surfaces, green/red/amber/slate reserved for compatibility statuses), Button, Card, Badge, Table, Tabs, Modal, Pagination, EmptyState, StatusBadge, Header, Footer, SearchBar, Breadcrumbs. Showcase page at `/design-system` (development reference only, not linked from the public site).
- [x] `develop` branch created; branch workflow documented in README
- [x] README setup instructions verified end-to-end by a fresh clone — see below

**Tests:** `npm run lint` passes with zero warnings; `npm run build` passes (3 routes: `/`, `/_not-found`, `/design-system`, all static). Production server smoke-tested: homepage 200 (hero + honest empty state for categories when Supabase is unconfigured), design-system 200, unknown route 404. Responsive check (Playwright, screenshots in `~/workspace/techboto/design-check/`): homepage and design-system at 1440 / 820 / 390 px — all 200, zero horizontal overflow, visually verified (navy header, bordered cards, status colours only on compatibility badges).

**Known limits / not yet verified:** the app's Supabase connection has not been exercised with real keys in this environment — the anon key value is not available to the agent (vault is write-only for the agent), so live-data rendering is verified only through the read-only connector (REST reads return the real rows) and the code path that uses them. To see live categories locally, copy `.env.example` to `.env.local` and fill in the Supabase URL + publishable key from the dashboard (Settings → API). **Environment note:** `/tmp` is a 512 MB tmpfs — `npm install` fails there with ENOSPC. Scaffold/install on the home disk (147 GB free) and set `TMPDIR=~/workspace/.tmp` for npm work.
**Remaining issues:** Sanity project creation; Vercel connection (open question — connect now or after Phase 1); product data sourcing decision.
**Decisions needed:** repository visibility (private now); webfont (system stack adopted for Phase 1).

## Phase 2 — Database and backend (complete — 2026-12-10 ~02:13 PKT)

Exit criteria: all 19 tables exist via numbered migrations; RLS enabled and tested with anon/user/admin sessions; seed data (categories, product types, spec definitions) applied; server-side data operations working. All met: 20 tables now exist (the original 19 + `rate_limits` from migration 0014); RLS 51/51 and triggers 33/33 verified live; seed counts verified; the rate-limit store function smoke-tested live (allowed=true, remaining=4 on a 5/60s call).

- [x] Migrations 0001–0012 drafted for review (files in `supabase/migrations/`, see DATABASE_SCHEMA.md §5) — includes the v2 additions: composite-FK category integrity, spec validation trigger, verification-history trigger, audit-log trigger, rule versioning, `saved_comparison_items`, media licensing columns, token-based check lookup. NOT applied anywhere yet; application is a separate step needing owner approval and a Supabase project.
- [x] Migrations 0001–0012 applied to the development Supabase project (2026-12-09, via the dashboard SQL editor) and verified: all 19 tables exist, seed counts confirmed (5 categories, 37 product types, 120 spec definitions).
- [x] Migration 0013 drafted for review (2026-12-09) — table-level GRANTs (DATABASE_SCHEMA.md §4 principle 9). Found after 0001–0012 were applied: the migrations had RLS policies but no table grants, so every REST read returned 403 "permission denied for table …" even with the service-role key. 0013 mirrors the 0009 policies exactly (least privilege; service_role ALL on all 19 tables; price_records service-role only). Syntax-checked with pglast (0 errors) and cross-checked against the policies. **Applied 2026-12-09 ~23:26 PKT and verified: REST reads now work (5 categories, 37 product types, 120 spec definitions readable via the API). The 403 is fixed.**
- [x] RLS policies per DATABASE_SCHEMA.md §4; policy tests documented — test script `supabase/tests/rls_matrix.sql` (51 cases: anon 19, user 22, admin 10) written and syntax-checked with pglast. **Run 2026-12-10 ~01:07–01:12 PKT against the dev database via the dashboard SQL editor: 51/51 cases passed, no error, cleanup verified (0 test rows left).** Three script bugs were found and fixed along the way (commits aaf79ab, 08cac9c, c789abb): missing `saved_comparisons.public_id` / `device_profiles.category_id` (NOT NULL, no default), the active test rule could not be deleted (demote to draft first — prevent_rule_version_delete), and the test run's own audit rows blocked deleting the test users (delete them first). The same audit-row fix was applied pre-emptively to the triggers script.
- [x] Seed: 5 categories, product types, spec definitions for cameras/NAS/docks (+ assistive/smart-home drafts) — applied with migrations 0001–0012 (5 categories, 37 product types, 120 spec definitions verified live).
- [x] `src/lib/supabase` queries + Zod validation schemas (built in Phase 1: `src/lib/products/queries.js`, `src/lib/utils/validation.js`)
- [x] Admin audit log table + trigger logging verified; verification-history trigger verified — test script `supabase/tests/triggers_validation.sql` (V1–V24 spec fixtures + H1–H4 verification-history + A1–A5 audit) written and syntax-checked with pglast. **Ran 2026-12-10 ~01:44 PKT: 31/33, ~01:57 PKT: 30/33, and after migration 0015 was applied ~02:07 PKT: 33/33 — all cases pass.** The H1–H4 verification-history and A1–A5 audit cases all pass. Note: V19 now denies via the composite FK (`product_specs_definition_fk`), not the trigger's ownership error — `trg_product_specs_set_type` runs first and normalises the row's product_type_id to the product's type, so the trigger's ownership check is unreachable in practice and the FK is the live ownership enforcer.
- [x] Spec validation trigger + mirrored Zod contract tested against the same fixture set (DATABASE_SCHEMA.md §8) — Zod side done: `buildSpecValueSchema()` in `src/lib/utils/validation.js` + `tests/validation.test.js` (23 tests, all passing, `npm test`). DB side: **a real bug was found 2026-12-10** — `validate_product_specification()` (migration 0003) rejected every list value that reached the element-type check with "missing FROM-clause entry for table v_elem" (the loop variable was declared jsonb, so `v_elem.value` was not a record field). V14/V17/V19 had been passing for the wrong reason. **Fixed by migration 0015 (APPLIED 2026-12-10 ~02:07 PKT with owner approval; function verified live via pg_get_functiondef showing `v_elem record`): declare `v_elem` as record.** The triggers test re-run after applying it passed 33/33. Both layers now agree on every fixture.
- [x] Rate-limiting mechanism chosen and implemented for public write endpoints — **Phase 2 decision (2026-12-09): Supabase-backed store** (migration 0014, `rate_limits` table + `check_rate_limit()` + `prune_rate_limits()`; library `src/lib/rate-limit/` with the SECURITY.md §6 presets — 30/10 min reports, 60/10 min checks and result lookups — hashed keys, fail-closed, `withRateLimit()` wrapper). The library is store-agnostic: when Vercel is connected the store swaps to Edge Config / Upstash Redis and callers do not change. SECURITY.md §6 updated. **Migration 0014 APPLIED 2026-12-10 ~02:12 PKT with owner approval and verified live (rate_limits table exists; check_rate_limit and prune_rate_limits exist).** Unit tests `tests/rate-limit.test.js` (5 tests, passing); the store function itself is verified after 0014 is applied.
- [x] Initial admin architecture (layout guard, role checks) — `src/lib/auth/roles.js` (role constants + helpers), `src/lib/auth/guards.js` (`getCurrentUserWithRole()`, `requireAdmin()`), `src/app/admin/layout.js` (force-dynamic + guard; nav grows in Phase 4) and a placeholder `src/app/admin/page.js` so the guard is exercisable. The sign-in page (/auth/login) lands in Phase 8; the admin area is not linked from the public site.

**Tests:** migration up/down on a throwaway project (deferred — needs a second Supabase project or a local Postgres; no throwaway project exists yet); RLS matrix test 51/51 (2026-12-10); triggers/validation test 33/33 (2026-12-10); validation schema tests (`npm test`: 28 tests, all passing); rate-limit store function smoke-tested live 2026-12-10 (allowed=true, remaining=4 on a 5/60s call).

**Notes:** adding `"type": "module"` to package.json (so `node --test` runs the ESM test files) forced `postcss.config.js` / `tailwind.config.js` to become `postcss.config.mjs` / `tailwind.config.mjs` (ESM default exports, assigned to a named const first for the import/no-anonymous-default-export rule). Build verified after the rename (routes: `/`, `/_not-found`, `/design-system` static; `/admin` dynamic).

## Phase 3 — Frontend and public website (in progress — second slice done 2026-12-10)

Exit criteria: homepage complete per PROJECT_REQUIREMENTS.md §6; all five category pages live; product detail, brand pages, search + filters working; responsive on desktop/tablet/mobile; SEO basics (titles, meta, sitemap, robots.txt, structured data) live.

- [x] Homepage (header, search, hero, categories, featured/popular comparisons, compatibility section, guides, how-it-works, footer) — full §6 version (2026-12-10): hero, live categories, featured + popular comparison sections, compatibility entry point, buying guides (Sanity), how-it-works. Header/footer pre-existed. Featured/popular comparisons have no data source until Phase 5, so both sections render an honest empty state; guides render an empty state until editorial content is published (Sanity project has none yet). SEO: WebSite JSON-LD, canonical https://www.techboto.com.
- [x] Category pages + filters + sorting — `/categories` index (all five categories with product-type sub-links) and `/categories/[slug]` (description, optional Sanity category intro via a minimal plain-text portable-text helper, product-type filter + sort by newest/name A–Z/name Z–A as a no-JS GET form, 12 products per page, pagination). Filters/sort/pagination are real server-side logic (extended `getPublishedProducts` with sort/offset, new `getPublishedProductCount`, brand embedded in the product select). With 0 published products the grid is the honest `NoProductsYet` empty state. Static shell + Suspense-streamed listing: reading `searchParams` in the page itself 500d on on-demand static renders (DYNAMIC_SERVER_USAGE), fixed by moving the listing into a child component behind Suspense. SEO: per-category title/description, canonical https://www.techboto.com/categories/<slug>, Open Graph, BreadcrumbList JSON-LD always, ItemList JSON-LD when products exist.
- [ ] Product detail pages (spec tables, sources, media, related products)
- [x] Product detail pages (2026-12-10) — `/products/[slug]`: brand link, verification badge, relative price-position badge only (never an exact price), description, full SpecTable (typed values formatted by `src/lib/products/spec-values.js`: `value_display` wins, booleans Yes/No, lists joined, empty list "None", missing "No data"), sources section (type, publisher, checked date, external link), related products via `product_relationships`. Product + BreadcrumbList JSON-LD, canonical, Open Graph. Unknown slug → `notFound()` (404) when Supabase is configured; unconfigured → honest "unavailable" state, same as the category page.
- [ ] Brand pages
- [x] Brand pages (2026-12-10) — `/brands/[slug]`: description, country of origin, official-website link, published products 12/page with pagination, BreadcrumbList + ItemList JSON-LD, canonical.
- [ ] Search page + full-text search
- [x] Search page + full-text search (2026-12-10) — `/search`: full-text search over the `search_vector` (`websearch` parsing, safe for raw user input), 12/page, validated by the existing `searchQuerySchema`; results are `noindex, follow` (thin query pages stay out of the index) and the sitemap excludes `/search`. Header SearchBar already submitted here.
- [ ] Static pages: about, contact, methodology, privacy, terms, cookie policy
- [x] Static pages (2026-12-10) — `/about`, `/methodology`, `/contact`, `/privacy-policy`, `/terms`, `/cookie-policy`, all with per-page titles/descriptions and www canonicals. Content is drawn from the project docs only (PROJECT_REQUIREMENTS, COMPATIBILITY_ENGINE, SECURITY, IMAGE_AND_DATA_SOURCES): no contact address is invented — the contact page says plainly that no form or address exists yet and both arrive with user accounts (Phase 8) — and the privacy/terms/cookie pages describe the actual data practices (minimum personal data, hashed rate-limit keys, no personal data in logs, session cookies only, no advertising/tracking cookies).
- [ ] SEO: metadata, canonicals, sitemap, robots.txt, Product/ItemList/BreadcrumbList JSON-LD — **mostly done in this slice:** metadataBase (https://www.techboto.com, www canonical), per-page titles/descriptions, canonicals on homepage/categories/category pages, Open Graph (site-wide + per category), `/sitemap.xml` (existing public routes + live category URLs; falls back to static routes when Supabase is unconfigured), robots.txt (Allow /; Disallow /admin and /design-system; Sitemap line), WebSite JSON-LD (homepage), BreadcrumbList (categories + category pages), ItemList (category pages, when products exist). **Remaining: Product JSON-LD — arrives with product detail pages.**
- [x] SEO (2026-12-10, second slice) — Product JSON-LD is done (product pages, with brand/category only when known). Sitemap now lists the six static pages plus live brand and product URLs (products capped at 1,000 slugs in `getPublishedProductSlugs`); `/search` is excluded as noindex. SearchBar gained an `id` prop so the search page's second bar does not duplicate the header's input id.
- [x] Shared components for the above (not a separate checkbox): `src/components/products/ProductCard.js` (brand, name, model, tagline, relative price-position badge only — never an exact price; links to `/products/[slug]`), `SpecTable.js` (definitions grouped by area, missing values render as "No data"), `NoProductsYet.js`, `CategoryFilters.js`, `src/components/seo/JsonLd.js`, `src/lib/site.js` (SITE_URL), `src/lib/sanity/portableText.js` (plain-text portable-text helper). All four product components are showcased on `/design-system` with clearly labelled sample data.
- [x] Shared components, second slice (2026-12-10): `src/lib/products/spec-values.js` (`formatSpecValue` / `formatSpecValues`, unit-tested in `tests/spec-values.test.js`, 7 tests); queries extended in `src/lib/products/queries.js` — brands (`getBrands`, `getBrandBySlug`), `getCategoryById`, `brandId` filter on the published-products list/count, `getPublishedProductSlugs`, `getProductSpecs`, `getProductSources`, `getRelatedProducts`, `searchPublishedProducts` + `searchPublishedProductCount` (full-text `websearch`); `PRICE_POSITION_LABELS` exported from ProductCard for the detail page.

**Tests:** Playwright smoke tests on key pages (2026-12-10, script `~/workspace/techboto/phase3-check.js`): `/`, `/categories`, `/categories/photography`, `/categories/computer-accessories?type=usb-c-docks&sort=name-asc`, `/design-system` at 1440/820/390 px — all 15 checks returned 200 with zero horizontal overflow; screenshots in `~/workspace/techboto/design-check/phase3/` and visually checked. `sitemap.xml` 200 (lists `/` and `/categories` when unconfigured — category URLs appear once Supabase is configured); `robots.txt` 200. Lint zero errors/warnings; `npm test` 28/28; production build passes. **Not verified in the sandbox:** the category page's live-data success path (real category name, filters, product grid) — no Supabase keys are available to the agent, so the sandbox only exercises the honest "unavailable" state; the success path needs the app's `.env.local` keys (user's machine or a Vercel preview). Lighthouse ≥ 90 still to run.

**Second slice (2026-12-10):** product detail, brand pages, search, six static pages, Product JSON-LD, sitemap brand/product URLs. Playwright re-run (same script, extended): 15 pages × 3 viewports = 45 checks, all 200 with zero horizontal overflow; screenshots in `~/workspace/techboto/design-check/phase3/` and visually checked (search and product-unavailable states render the honest empty state). `sitemap.xml` and `robots.txt` verified 200 by curl (not viewport-checked — raw XML/text does not wrap in the browser). Lint zero errors/warnings; `npm test` 35/35 (28 + 7 new spec-values tests); production build passes (new routes: `/products/[slug]`, `/brands/[slug]`, `/search` dynamic, six static pages). Verified in served HTML: search page carries `noindex, follow`; about page canonical is `https://www.techboto.com/about`. **Still not verified in the sandbox:** the live-data success paths (a real product page with specs/sources/related, a real brand page, real search results) and the 404 for an unknown product/brand slug — with no Supabase keys the sandbox exercises only the "unavailable" state; both need the app's `.env.local` keys or a Vercel preview. Lighthouse ≥ 90 still to run.

## Phase 4 — Administration (in progress — slices 1–2 done 2026-12-10)

Exit criteria: admin can add/edit/publish/unpublish products, manage categories/types/brands/specs/rules/media/sources, verify products, review reported issues — all behind auth + role checks, all audit-logged.

- [x] Admin dashboard overview
- [x] Product management (CRUD, publish flow, verification)
- [x] Specification definition management
- [x] Source and image management (signed uploads, licence registry)
- [x] Compatibility rule management
- [x] Reported-issues review queue

**Slice 1 (2026-12-10): admin dashboard overview + product management.** Dashboard (`/admin`): counts by product status and verification status, open reported issues, recent audit activity (last 10), quick links; honest empty states. Product management (`/admin/products`, `/admin/products/new`, `/admin/products/[id]`): server-side search/status/verification filters + pagination (12 per page), create/edit forms, spec editor (typed values via the existing `buildSpecValueSchema` Zod validation), source editor (list/add), price editor (view/add/deactivate — exact prices admin-only, never public), publish/unpublish/archive with the server-side publish gate (verification `verified` + ≥1 source + primary image `commercial_use_allowed`, unless an explicit override with a recorded reason — override is audit-logged), verification workflow (status + reviewer note + source; the verification-history trigger records it), on-demand revalidation of `/`, `/categories/[slug]`, `/brands/[slug]`, `/products/[slug]`, `/sitemap.xml` on publish/unpublish/archive. Admin nav extended (Dashboard, Products). No migration created or applied.

- **Audit:** every admin write inserts an explicit app-level audit row (`src/lib/admin/audit.js`) with actor, action, table, record and before/after values. The row-level trigger cannot see the actor through supabase-js: `set_audit_context()` cannot be used via `supabase.rpc()` (migration 0008's own comment — each RPC call is a separate transaction and the settings would be discarded; DATABASE_SCHEMA.md §9 says the same), so trigger-level audit rows fire with actor NULL in this path (the documented fallback). The pooled-`pg` pattern (§9 pattern 1, needs a `DATABASE_URL`/DB password the app does not have) is a future hardening, not a launch requirement.
- **Verified 2026-12-10:** `npm test` 69/69 (35 pre-existing + 34 new: 8 publish-gate, 5 guard/audit, 21 admin-product incl. gate-refuses-before-any-write and audit-row assertions, all against an in-memory fake Supabase client in `tests/fake-supabase.js`); `npm run lint` zero errors/warnings; production build passes (14 static pages; the four admin routes are dynamic). Playwright smoke (`~/workspace/techboto/phase4-check.js`, screenshots in `~/workspace/techboto/design-check/phase4/`): 12/12 checks — unauthenticated `/admin`, `/admin/products`, `/admin/products/new` and `/admin/products/[id]` all 307-redirect to `/auth/login?next=/admin` (destination 404s — the login page is Phase 8, expected) with zero horizontal overflow at 1440/820/390 px.
- **Still unverified:** authenticated rendering of the admin pages (no login page, no Supabase keys in the sandbox — needs `.env.local` keys or a Vercel preview); audit rows and the verification-history trigger firing against the live database (the trigger behaviour itself was verified in Phase 2, 33/33); live publish revalidation; the storage bucket and the live upload path (see slice 2 below).
- **Deliberately not built (later slices/phases):** no login page (Phase 8). No new dependencies. Category/type/brand management pages are not built yet — the exit criteria list them; definitions, rules, media, sources and issues are done in slice 2, products in slice 1.

**Slice 2 (2026-12-10): spec-definition management, source and image management, compatibility-rule management, reported-issues review queue.** Spec definitions (`/admin/spec-definitions`, `/new`, `/[id]`): list with product-type filter + search, create/edit (key, product type and data type immutable after creation; enum allowed values and list element type changeable only while unused), delete refused while stored spec values reference the definition; validation mirrors the DB CHECKs (list needs an element type; an enum with no allowed values is representable and rejects everything — the V24 state). Media (`/admin/media`, `/new`, `/[id]`): licence registry with tri-state commercial use (true/false/NULL = unknown, never assumed yes), evidence rule (a commercial-use claim needs an evidence URL or a permission reference — enforced on create and on the merged row at update), review queue (review due, licence expired, commercial use unconfirmed), set/clear primary image (updates `products.primary_media_id`, which the publish gate reads), delete refused while primary. Signed-upload flow: POST `/api/admin/media/sign-upload` returns a service-role signed URL (path server-built as `products/<slug>/<uuid>-<filename>`); the client PUTs the file, then registers the row. No storage bucket exists yet — verified: no `storage.buckets` creation in any migration 0001–0015 and none recorded — so the endpoint answers 503 with a clear message until the bucket is created; the bucket-creation SQL is drafted (not applied) at `supabase/storage/product-media-bucket.sql`, with an open decision recorded in it (private bucket vs public bucket with public-read-only policy) for the owner. Rules (`/admin/rules`, `/new`, `/[id]`): list with category/status/search filters, create as draft, edit drafts freely, new version (copies content, version + 1, draft), activate (retires the previously active version first — status superseded, `valid_to` now, `superseded_by` set — then activates the draft, so the partial unique index on active versions is never violated), retire, delete drafts only; active/superseded/retired versions are immutable (the app refuses before the DB trigger would, and trigger errors are surfaced readably); version history per (category, product type, feature key). Issues (`/admin/issues`, `/[id]`): list defaulting to open, detail with a link to the affected product, resolve/reject/investigate with a resolution note (required for resolved/rejected); resolved and rejected are terminal. Sources (`/admin/sources`): read-only global list with filters and product links; editing stays on the product page. Admin nav extended (Dashboard, Products, Specs, Media, Rules, Issues, Sources). No migration created or applied; no bucket created.

- **Audit:** every slice-2 mutation writes an explicit app-level audit row (same `src/lib/admin/audit.js` pattern as slice 1). `specification_definitions`, `product_media`, `reported_data_issues` have no row-level audit trigger, so the app-level row is their only record; `compatibility_rules` has a trigger row (actor NULL in this path, the documented fallback).
- **Verified 2026-12-10:** `npm test` 119/119 (69 pre-existing + 50 new: 12 spec definitions, 13 rules, 17 media, 8 issues — versioning transitions, licence-queue surfacing, issue resolution, spec validation, all against the in-memory fake Supabase client, extended with `is`/`lte`/`gte`/`lt`/`gt` and `or()` support for those operators); `npm run lint` zero errors/warnings; production build passes (the 16 admin routes are dynamic, including the new `/api/admin/media/sign-upload`). Playwright smoke (`~/workspace/techboto/phase4-check.js`, screenshots in `~/workspace/techboto/design-check/phase4/`): 48/48 checks — unauthenticated `/admin`, `/admin/products` (+new, +edit), `/admin/spec-definitions` (+new, +edit), `/admin/media` (+new, +edit), `/admin/rules` (+new, +detail), `/admin/issues` (+detail) and `/admin/sources` all 307-redirect to `/auth/login?next=/admin` (destination 404s — the login page is Phase 8, expected) with zero horizontal overflow at 1440/820/390 px.
- **Still unverified (slice 2):** authenticated rendering of the new admin pages; the live upload path end-to-end (bucket does not exist — the 503 path is the verified behaviour until it is created); rule-versioning trigger behaviour against the live database (verified in Phase 2, not re-exercised live here).
- **Bugs found and fixed in slice 2 (before reporting):** four list pages imported `ADMIN_PAGE_SIZE` from their own lib module, which does not export it (it lives in `src/lib/admin/products.js`) — would have failed the build; the issue detail page treated `getAdminIssueById` as returning the issue row, but it returns `{ issue, product }`; the issue list showed no product name because `listAdminIssues` returned no product lookup (now returns a products Map like the media/sources lists); the issue-resolve form submitted `admin_notes` but the schema expects `note`; the three `new` pages imported `./actions` instead of `../actions`.

**Tests:** role-guard tests (403 for non-admins); audit log verification; publish flow end-to-end.

## Phase 5 — Comparison engine (not started)

Exit criteria: same-category comparisons work end-to-end; biggest-differences table with margins; full spec tables grouped by area; per-area leaders; "no data" handling; same-class rule enforced with explanation.

- [ ] Compare tray (add/remove products, persisted in state)
- [ ] Compare page (`/compare/[slug]`) + shareable URLs
- [ ] `src/lib/compare/engine.js` + `scoring.js` with transparent basis
- [ ] Difference classification (thresholds per spec, see DATABASE_SCHEMA.md)
- [ ] Saved comparisons (user accounts)

**Tests:** unit tests for diff/margin/leader logic; cross-type comparison refused with explanation.

## Phase 6 — Compatibility engine (not started)

Exit criteria: category workflows live for all five categories; deterministic evaluation verified; four statuses with explanations; mandatory-rule behaviour verified; fit score rules verified; edge cases (missing data, no rules) handled.

- [ ] Workflow definitions for all five categories
- [ ] Compatibility form (device select / manual entry)
- [ ] `src/lib/compatibility/engine.js` + rules loading
- [ ] Result page (`/compatibility/results/[id]`) with per-feature explanations
- [ ] Saved checks + device profiles

**Tests:** unit tests for every rule type, mandatory failure, mandatory unknown, fit-score rules (see COMPATIBILITY_ENGINE.md §9).

## Phase 7 — Sanity and editorial integration (not started)

Exit criteria: Sanity schemas live; guides render from Sanity; category introductions and methodology published; internal linking between guides, categories and products; revalidation webhook working.

- [ ] Sanity schemas + Studio access for the owner
- [ ] Guide pages, category intros, methodology, help pages
- [ ] Internal linking (guides ↔ categories ↔ products)
- [ ] On-demand revalidation webhook

**Tests:** guide renders with real Sanity content; revalidation webhook verified.

## Phase 8 — User features and monetisation readiness (not started)

Exit criteria: registration/login working; profiles, saved comparisons, saved device profiles, shareable links; report-issue flow live; affiliate-link infrastructure present but inactive (no live affiliate links).

- [ ] Auth pages + account area
- [ ] Saved comparisons / device profiles / saved checks
- [ ] Report incorrect information flow
- [ ] Affiliate-link infrastructure (tracking, disclosure components) — inactive until approval
- [ ] Delete-account flow

**Tests:** auth flows; owner-only data isolation verified; share links work signed-out where public.

## Phase 9 — Quality assurance and launch preparation (not started)

Exit criteria: all major workflows tested end-to-end; security checklist (SECURITY.md §12) fully verified; responsive/performance/accessibility reviewed; deployment runbook followed; domain connection instructions prepared (no DNS change made).

- [ ] End-to-end workflow tests (discover → compare → check compatibility → save)
- [ ] Security review + RLS review
- [ ] Performance optimisation + Lighthouse targets (DEPLOYMENT.md §7)
- [ ] Accessibility review (keyboard, screen reader, contrast)
- [ ] Backup-restore test
- [ ] Deployment runbook + domain connection instructions (owner executes DNS changes)

**Tests:** full Playwright suite green; security checklist signed off in this document.

## Missing permissions / credentials (as of 2026-12-09)

| Item | Status | Needed for |
| --- | --- | --- |
| Supabase project (URL, anon key, service-role key) | **Not provided** | Phase 1 connection, Phase 2 migrations |
| Sanity project (project ID, dataset, API token) | **Not created** | Phase 1 connection, Phase 7 editorial |
| Vercel project connection | **Not set up** | Preview deployments (Phase 1+), production (Phase 9, with approval) |
| Domain (Spaceship) | Purchased; **no DNS changes** | Production domain connection (Phase 9, owner approval required) |
| Repository visibility | Private (current) | Owner decision: private or public |
| Product data source | **Decided 2026-12-10: official manufacturer websites — publicly available, allowable data only; real products/specs/prices in backend, relative price tags on frontend** | Phase 3+ population; no fixed product count — coverage driven by ~50 companies across the five categories, listing their products for comparison; no products populated yet (0 in DB) |
| Affiliate programmes | None approved | Phase 8 infrastructure only; no live links until approved |

Credentials must be provided through the secure credential flow or set directly in Vercel/Supabase dashboards — never pasted into chat, never committed to the repository.
