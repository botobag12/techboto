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

## Phase 1 — Project foundation (pending owner approval)

Exit criteria: Next.js app runs locally; Tailwind + design tokens live; folder structure in place; Supabase and Sanity clients connected; design system components built; documentation current.

- [ ] Initialise Next.js (App Router, JavaScript) + Tailwind CSS
- [ ] Project structure per ARCHITECTURE.md §3
- [ ] `.env.example`, `.gitignore`, `.nvmrc`, ESLint config
- [ ] Supabase clients (`client.js`, `server.js`, `admin.js`) + connection verified
- [ ] Sanity project connected; schemas for guide / category intro / methodology / help page
- [ ] Design system: tokens, Button, Card, Badge, Table, Tabs, Modal, Pagination, EmptyState, Header, Footer, SearchBar, Breadcrumbs
- [ ] `develop` branch created; branch workflow documented in README
- [ ] README setup instructions verified end-to-end by a fresh clone

**Tests:** build passes; lint passes; design system renders on desktop/tablet/mobile widths.

## Phase 2 — Database and backend (not started)

Exit criteria: all 19 tables exist via numbered migrations; RLS enabled and tested with anon/user/admin sessions; seed data (categories, product types, spec definitions) applied; server-side data operations working.

- [x] Migrations 0001–0012 drafted for review (files in `supabase/migrations/`, see DATABASE_SCHEMA.md §5) — includes the v2 additions: composite-FK category integrity, spec validation trigger, verification-history trigger, audit-log trigger, rule versioning, `saved_comparison_items`, media licensing columns, token-based check lookup. NOT applied anywhere yet; application is a separate step needing owner approval and a Supabase project.
- [x] Migrations 0001–0012 applied to the development Supabase project (2026-12-09, via the dashboard SQL editor) and verified: all 19 tables exist, seed counts confirmed (5 categories, 37 product types, 120 spec definitions).
- [x] Migration 0013 drafted for review (2026-12-09) — table-level GRANTs (DATABASE_SCHEMA.md §4 principle 9). Found after 0001–0012 were applied: the migrations had RLS policies but no table grants, so every REST read returned 403 "permission denied for table …" even with the service-role key. 0013 mirrors the 0009 policies exactly (least privilege; service_role ALL on all 19 tables; price_records service-role only). Syntax-checked with pglast (0 errors) and cross-checked against the policies. **Applied 2026-12-09 ~23:26 PKT and verified: REST reads now work (5 categories, 37 product types, 120 spec definitions readable via the API). The 403 is fixed.**
- [ ] RLS policies per DATABASE_SCHEMA.md §4; policy tests documented
- [ ] Seed: 5 categories, product types, spec definitions for cameras/NAS/docks (+ assistive/smart-home drafts)
- [ ] `src/lib/supabase` queries + Zod validation schemas
- [ ] Admin audit log table + trigger logging verified; verification-history trigger verified
- [ ] Spec validation trigger + mirrored Zod contract tested against the same fixture set (DATABASE_SCHEMA.md §8)
- [ ] Rate-limiting mechanism chosen and implemented for public write endpoints
- [ ] Initial admin architecture (layout guard, role checks)

**Tests:** migration up/down on a throwaway project; RLS matrix test; validation schema tests.

## Phase 3 — Frontend and public website (not started)

Exit criteria: homepage complete per PROJECT_REQUIREMENTS.md §6; all five category pages live; product detail, brand pages, search + filters working; responsive on desktop/tablet/mobile; SEO basics (titles, meta, sitemap, robots.txt, structured data) live.

- [ ] Homepage (header, search, hero, categories, featured/popular comparisons, compatibility section, guides, how-it-works, footer)
- [ ] Category pages + filters + sorting
- [ ] Product detail pages (spec tables, sources, media, related products)
- [ ] Brand pages
- [ ] Search page + full-text search
- [ ] Static pages: about, contact, methodology, privacy, terms, cookie policy
- [ ] SEO: metadata, canonicals, sitemap, robots.txt, Product/ItemList/BreadcrumbList JSON-LD

**Tests:** Playwright smoke tests on key pages; Lighthouse ≥ 90 desktop on homepage/category/product.

## Phase 4 — Administration (not started)

Exit criteria: admin can add/edit/publish/unpublish products, manage categories/types/brands/specs/rules/media/sources, verify products, review reported issues — all behind auth + role checks, all audit-logged.

- [ ] Admin dashboard overview
- [ ] Product management (CRUD, publish flow, verification)
- [ ] Specification definition management
- [ ] Source and image management (signed uploads, licence registry)
- [ ] Compatibility rule management
- [ ] Reported-issues review queue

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
| Product data source | **No data yet** | Phase 2+ population; biggest open decision (manual curation vs licensed provider vs manufacturer feeds) |
| Affiliate programmes | None approved | Phase 8 infrastructure only; no live links until approved |

Credentials must be provided through the secure credential flow or set directly in Vercel/Supabase dashboards — never pasted into chat, never committed to the repository.
