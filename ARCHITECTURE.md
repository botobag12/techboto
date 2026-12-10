# TechBoto — Architecture

## 1. System overview

TechBoto is a Next.js full-stack application. The browser talks to Next.js (App Router) only. Next.js talks to two backends:

```
                          ┌─────────────────────────┐
                          │  Browser / user         │
                          └────────────┬────────────┘
                                       │ HTTPS
                          ┌────────────▼────────────┐
                          │  Next.js (Vercel)       │
                          │  App Router, JavaScript │
                          │  Server Components +    │
                          │  Route Handlers         │
                          └────┬──────────────┬─────┘
                               │              │
                Supabase       │              │  Sanity
                (Postgres,     │              │  (editorial
                Auth, RLS,     │              │   content)
                Storage)       │              │
                          ┌────▼─────┐   ┌────▼─────┐
                          │ Supabase │   │  Sanity  │
                          │ project  │   │  project │
                          └──────────┘   └──────────┘
```

Rules that shape every decision below:

1. **Supabase is the source of truth** for structured product, specification, compatibility and user data. Nothing structured is stored in Sanity.
2. **Sanity is editorial only** — guides, buying advice, methodology, help pages, category introductions. Editorial pages may reference products by slug; they never own product data.
3. **No browser code ever holds a secret key.** The Supabase service-role key is used server-side only (Route Handlers / Server Components). The browser uses the publishable (anon) key with Row Level Security enforcing what it may see.
4. **Deterministic compatibility.** Compatibility is computed by explicit rules over verified specifications. No AI model is involved in any compatibility decision.
5. **No exact prices at launch.** Price data, when it exists, is a relative indicator only, and only from permitted sources.

## 2. Technology choices

| Decision | Choice | Reason |
| --- | --- | --- |
| Framework | Next.js (App Router) | Server Components for SEO-critical pages, Route Handlers for server-side writes, Vercel-native deployment |
| Language | JavaScript (not TypeScript) | Owner requirement. JSDoc annotations and runtime validation compensate for the lack of static types; see §9 |
| Styling | Tailwind CSS | Utility-first, design tokens via CSS variables, small and consistent design system |
| Database | Supabase / PostgreSQL | Managed Postgres, Auth, RLS, storage, realtime not required at launch |
| Auth | Supabase Auth (email + password, magic link optional) | Managed sessions, RLS integration via `auth.uid()` |
| CMS | Sanity | Structured editorial content, GROQ queries, no product-data duplication |
| Hosting | Vercel | Next.js-native, preview deployments per branch, edge caching |
| Search (launch) | PostgreSQL full-text search + `pg_trgm` | No extra service to pay for or operate; sufficient for catalogue size at launch |
| Images | Next.js `next/image` + Supabase Storage (product media) / Unsplash (editorial) | Optimised delivery, remote patterns allow-listed |

**What was deliberately not chosen:** TypeScript (owner requirement is JavaScript); a separate API server (Next.js Route Handlers cover the API surface); Elasticsearch/Algolia (unnecessary cost and operational overhead at launch — Postgres search is adequate and the schema keeps a migration path open); a headless commerce platform (TechBoto is not a store).

## 3. Proposed folder structure

```
techboto/
├── .env.example                 # Placeholder env vars only — no real values
├── .gitignore                   # .env*, node_modules, .next, .vercel
├── .nvmrc                       # Node version pin
├── next.config.mjs
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── jsconfig.json                # Path aliases: @/components, @/lib, ...
│
├── public/
│   ├── favicon.ico
│   ├── images/
│   │   ├── brand/               # Logo, wordmark (original assets only)
│   │   └── categories/          # Category hero imagery (licensed, documented)
│   └── robots.txt               # Generated at build; see DEPLOYMENT.md
│
├── src/
│   ├── app/
│   │   ├── layout.js            # Root layout, header, footer, metadata
│   │   ├── page.js              # Homepage
│   │   ├── globals.css          # Tailwind + design tokens
│   │   ├── not-found.js
│   │   ├── error.js
│   │   │
│   │   ├── categories/
│   │   │   ├── page.js          # All categories
│   │   │   └── [slug]/page.js   # Category page (products, filters)
│   │   ├── products/[slug]/page.js
│   │   ├── brands/[slug]/page.js
│   │   ├── compare/[slug]/page.js
│   │   ├── compatibility/
│   │   │   ├── check/page.js
│   │   │   └── results/[id]/page.js
│   │   ├── guides/[slug]/page.js        # Sanity editorial
│   │   ├── about/page.js
│   │   ├── contact/page.js
│   │   ├── methodology/page.js
│   │   ├── privacy-policy/page.js
│   │   ├── terms/page.js
│   │   ├── cookie-policy/page.js
│   │   ├── search/page.js       # Search results + filters
│   │   ├── auth/
│   │   │   ├── login/page.js
│   │   │   ├── register/page.js
│   │   │   └── callback/route.js
│   │   ├── account/
│   │   │   ├── page.js          # Profile, saved items, device profiles
│   │   │   ├── comparisons/page.js
│   │   │   └── devices/page.js
│   │   ├── admin/
│   │   │   ├── layout.js        # Admin-only guard (role check)
│   │   │   ├── page.js          # Dashboard overview
│   │   │   ├── products/
│   │   │   ├── categories/
│   │   │   ├── brands/
│   │   │   ├── specifications/
│   │   │   ├── compatibility-rules/
│   │   │   ├── media/
│   │   │   └── reported-issues/
│   │   │
│   │   └── api/
│   │       ├── search/route.js
│   │       ├── products/route.js
│   │       ├── compare/route.js
│   │       ├── compatibility/
│   │       │   ├── check/route.js
│   │       │   └── results/[id]/route.js
│   │       ├── report-issue/route.js
│   │       └── admin/
│   │           ├── products/route.js
│   │           ├── specifications/route.js
│   │           ├── compatibility-rules/route.js
│   │           └── reported-issues/route.js
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.js
│   │   │   ├── Footer.js
│   │   │   ├── SearchBar.js
│   │   │   └── Breadcrumbs.js
│   │   ├── ui/
│   │   │   ├── Button.js
│   │   │   ├── Card.js
│   │   │   ├── Badge.js
│   │   │   ├── Table.js
│   │   │   ├── Tabs.js
│   │   │   ├── Modal.js
│   │   │   ├── Pagination.js
│   │   │   └── EmptyState.js
│   │   ├── products/
│   │   │   ├── ProductCard.js
│   │   │   ├── ProductGallery.js
│   │   │   ├── SpecTable.js
│   │   │   └── PriceIndicator.js
│   │   ├── compare/
│   │   │   ├── CompareTray.js
│   │   │   ├── CompareTable.js
│   │   │   ├── DifferenceSummary.js
│   │   │   └── AreaSection.js
│   │   ├── compatibility/
│   │   │   ├── CompatibilityForm.js
│   │   │   ├── CompatibilityResult.js
│   │   │   ├── FeatureAssessment.js
│   │   │   └── StatusBadge.js
│   │   └── admin/
│   │       ├── AdminTable.js
│   │       └── ProductForm.js
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.js        # Browser client (anon key)
│   │   │   ├── server.js        # Server client (anon key + cookies)
│   │   │   └── admin.js         # Service-role client (server only)
│   │   ├── sanity/
│   │   │   ├── client.js
│   │   │   └── queries.js       # GROQ queries for guides/pages
│   │   ├── products/
│   │   │   ├── queries.js       # Product/category/brand reads
│   │   │   └── specs.js         # Spec grouping, units, display formatting
│   │   ├── search/
│   │   │   └── search.js        # Full-text search + filters
│   │   ├── compare/
│   │   │   ├── engine.js        # Side-by-side diff, margins, leaders
│   │   │   └── scoring.js       # Transparent weighted scoring (basis shown)
│   │   ├── compatibility/
│   │   │   ├── engine.js        # Deterministic rule evaluation
│   │   │   ├── rules.js         # Rule loading + validation
│   │   │   └── workflows.js     # Category-specific form definitions
│   │   ├── auth/
│   │   │   ├── roles.js         # Role checks (admin / user)
│   │   │   └── guards.js        # Server-side route protection
│   │   ├── images/
│   │   │   └── registry.js      # Image source/licence registry lookups
│   │   └── utils/
│   │       ├── slugs.js
│   │       ├── format.js
│   │       └── validation.js    # Zod schemas for all API inputs
│   │
│   └── sanity/
│       ├── schemas/
│       │   ├── guide.js
│       │   ├── categoryIntro.js
│       │   ├── methodologyPage.js
│       │   └── helpPage.js
│       └── sanity.config.js
│
├── supabase/
│   ├── migrations/               # Numbered SQL migrations, reviewed before apply
│   └── seed/
│       ├── categories.sql       # The five categories + product types (no products)
│       └── spec-definitions.sql # Category spec definitions (no invented values)
│
├── tests/
│   ├── compare.test.js
│   ├── compatibility.test.js
│   └── validation.test.js
│
└── docs/ (project documents live at repo root; see README.md)
```

### Why this layout

- **App Router colocation:** pages, layouts and API routes live together; each route's data fetching is a Server Component or Route Handler, which keeps secrets server-side by construction.
- **`src/lib` split by domain, not by layer:** `compare/` and `compatibility/` are separate engines with their own tests. The compatibility engine is deliberately isolated — it must be auditable without reading UI code.
- **Sanity schemas live in `src/sanity/`** but Sanity Studio is deployed separately (or run locally with `npm run sanity`); it is not part of the public site bundle.
- **Migrations are SQL files, not dashboard clicks.** Every schema change is a numbered, reviewable file in `supabase/migrations/`.

## 4. Rendering and data-fetching strategy

| Page type | Rendering | Data source |
| --- | --- | --- |
| Homepage, category, product, brand, compare | Static with revalidation (`revalidate = 3600`, on-demand revalidation on admin publish) | Supabase (published products only) |
| Search results | Dynamic (server-rendered per query) | Supabase full-text search |
| Compatibility check form | Client component (form state) | Supabase (device/product lookups) |
| Compatibility result | Dynamic, saved to DB, shareable URL | Supabase `compatibility_checks` |
| Guides / methodology / help | Static with revalidation | Sanity (GROQ) |
| Admin | Dynamic, authenticated, role-checked | Supabase (service-role client, server only) |
| Account pages | Dynamic, authenticated | Supabase (RLS, owner-only rows) |

Public product reads use the anon key with RLS policies that allow `SELECT` only on `status = 'published'` rows. All writes go through Route Handlers that validate input (Zod), check the session and role, then use the appropriate client.

## 5. Design system

### Colours (CSS variables in `globals.css`)

| Token | Value | Use |
| --- | --- | --- |
| `--navy` | `#0F2D5C` | Primary brand, primary buttons, navigation, key headings, selected elements |
| `--navy-dark` | `#0A1F42` | Hover states, footer background |
| `--navy-soft` | `#E8EEF7` | Subtle navy tints (selected tabs, highlights) |
| `--white` | `#FFFFFF` | Main background |
| `--grey-50` | `#F4F5F7` | Secondary backgrounds, cards |
| `--grey-200` | `#E3E6EA` | Borders, dividers |
| `--grey-600` | `#5B6470` | Secondary text |
| `--text` | `#2B2F36` | Body text (dark grey) |
| `--green` | `#15803D` | Compatible status only |
| `--green-soft` | `#E7F4EB` | Compatible status background |
| `--red` | `#C81E1E` | Incompatible status only |
| `--red-soft` | `#FDECEC` | Incompatible status background |
| `--amber` | `#B45309` | Conditional status only |
| `--amber-soft` | `#FEF3C7` | Conditional status background |
| `--slate` | `#64748B` | Unknown / insufficient-information status |

Green and red are reserved for compatibility statuses. They are not used for decorative elements, links or general UI. Conditional uses amber; Unknown uses neutral slate.

### Typography

- **Headings:** a clean grotesque sans (system stack first; a self-hosted webfont such as Inter may be adopted in Phase 1 — no external font CDN dependency at runtime). Weights 600–700 for headings.
- **Body:** same family, 400/500, base 16px, line-height 1.6.
- **Data/spec tables:** tabular numerals for comparable numbers.

### Components

One implementation each of: Button (primary navy / secondary outline / ghost), Card, Badge, Table (spec tables with sticky first column on mobile scroll), Tabs, Modal, Pagination, EmptyState, StatusBadge (compatibility), SearchBar, Breadcrumbs. All components are responsive-first and keyboard-accessible (focus-visible rings, aria labels on interactive controls).

## 6. Comparison UX (pattern study — Versus)

Studied 2026-12-09: a live Versus comparison page and the Versus methodology page (UX patterns only; no branding, assets, text or layouts copied). Patterns adopted and adapted for TechBoto:

1. **Head-to-head header** — the products being compared, with images, names and brands, above the fold.
2. **Plain-language verdict first** — a short summary of the outcome before the detail, with the basis of any scoring stated.
3. **Biggest differences** — a short table of the facts that differ meaningfully, with a margin column (absolute and percentage difference). Small or irrelevant differences are not promoted.
4. **Full record grouped by area** — all specifications, grouped by area (e.g. Design, Imaging, Power, Connectivity), each area collapsible, with a per-area leader where one exists.
5. **Missing data is explicit** — unconfirmed values are shown as "No data", never guessed, and never count for or against a product.
6. **Same-category rule** — comparisons are only offered between products in the same category, whatever their product type. Cross-category comparison is refused with an explanation, not silently allowed. Within a category, specifications shared by the compared products compare directly; a specification belonging to only one product type shows as "No data" for products that do not have it.
7. **Transparent scoring** — any weighted score shows its basis (which facts, which weights) and links to the methodology page.
8. **Price position, not price** — a relative indicator (Cheaper / More expensive / Similar / Unavailable) until permitted price data exists.

TechBoto's implementation differs in branding, layout, wording, scoring presentation and the addition of compatibility-check entry points on every comparison — those are original to TechBoto.

## 7. Compatibility engine (summary)

Full design in [COMPATIBILITY_ENGINE.md](COMPATIBILITY_ENGINE.md). In brief:

- Rules are data, not code: `compatibility_rules` rows define, per category/product type, the feature, the rule type, the expected value, whether it is mandatory, and the explanation text shown for each outcome.
- The engine loads the rules, the product's verified specs and the user's device profile, evaluates each rule, and returns per-feature statuses plus an overall status.
- Rules are versioned and immutable once active (schema v2): editing a rule creates a new version row, and each saved check stores the evaluated rule version IDs plus a frozen snapshot of the exact rules evaluated, so old results stay explainable and auditable.
- Overall status rule: any mandatory feature **Incompatible** → overall **Incompatible**; any mandatory feature **Unknown** → overall at most **Conditional** (never Compatible); otherwise the worst feature status governs, with Conditional taking precedence over Compatible.
- A weighted fit score (0–100) may be displayed where meaningful. It is labelled a "fit score", never a probability, and its weights are published on the methodology page.

## 8. Branch and release workflow

- `main` — stable. Protected: no direct commits, no force-push. Deploys to production (only with owner approval).
- `develop` — integration. Feature branches merge here via pull request with at least a self-review checklist (build passes, tests pass, no secrets, no invented data).
- `feature/<name>` — one feature per branch, branched from `develop`.
- Vercel preview deployments for `develop` and feature branches (after Vercel is connected). Production deployment is a deliberate, approved act — never automatic from a push.
- Tags (`v0.1.0`, …) mark phase completions.

## 9. JavaScript discipline (no TypeScript)

Because the project is JavaScript-only by requirement, the following compensate for the absence of static types:

- **Zod schemas** for every API input and every Supabase write payload (`src/lib/utils/validation.js` and per-domain schemas).
- **JSDoc `@typedef` blocks** for core entities (Product, Specification, CompatibilityRule, CompatibilityResult) in `src/lib`.
- **ESLint** with `eslint-plugin-jsdoc` recommended rules, run in CI.
- **Tests** for the compare engine, compatibility engine and validation schemas (see `tests/`).

## 10. Major architectural decisions (record)

| # | Decision | Alternatives considered | Status |
| --- | --- | --- | --- |
| D1 | Supabase as sole source of truth for structured data; Sanity editorial only | Sanity for products (rejected — wrong tool, duplicates data); custom Postgres (rejected — Supabase provides Auth/RLS/storage in one place) | Approved 2026-12-09 |
| D2 | EAV-style spec model (`specification_definitions` + `product_specifications`) with typed value columns | Fixed columns per category (rejected — five separate schemas); JSONB blob (rejected — no per-spec typing, validation or indexing) | Approved 2026-12-09 |
| D3 | Postgres full-text search at launch | Algolia/Elasticsearch (deferred — cost and ops overhead unjustified at launch; schema keeps migration path) | Approved 2026-12-09 |
| D4 | Compatibility as data-driven rules, not code branches | Hard-coded per-category logic (rejected — unmaintainable, unauditable); AI decision (rejected — explicitly excluded by spec) | Approved 2026-12-09 |
| D5 | Static + revalidation for public pages; dynamic for search/account/admin | Fully dynamic (rejected — slower, worse SEO); fully static (rejected — search and saved state need dynamism) | Approved 2026-12-09 |
| D6 | JavaScript, not TypeScript | TypeScript (owner requirement is JavaScript; compensated by Zod + JSDoc + tests) | Fixed by spec |
| D7 | Vercel hosting, Spaceship domain — DNS untouched | Other hosts (deferred; Vercel is the stated preference) | Approved 2026-12-09 |
| D8 | Product category integrity via composite FK `(product_type_id, category_id)` on `products` | Trigger-only check (rejected — bypassable, not declarative) | Proposed in schema v2 |
| D9 | Spec validation by trigger function + mirrored Zod contract | DB-only validation (rejected — poor error messages); app-only validation (rejected — bypassable) | Proposed in schema v2 |
| D10 | Verification history as an auto-written trigger table (`product_verification_history`) | App-only history writes (rejected — incomplete on direct SQL edits) | Proposed in schema v2 |
| D11 | Immutable compatibility rule versions + frozen rule snapshots on checks | In-place rule edits (rejected — old results become unexplainable); version IDs without snapshot (rejected — depends on rows that may be purged) | Proposed in schema v2 |
| D12 | Saved comparisons normalised to `saved_comparison_items` junction table | `product_ids uuid[]` array (rejected — no FK, no ordering, no uniqueness) | Proposed in schema v2 |
| D13 | Append-only `admin_audit_log`: trigger on seven admin tables + explicit app-level business-action rows; no UPDATE/DELETE for anyone | App-only logging (rejected — misses direct SQL changes); editable log (rejected — not an audit log) | Proposed in schema v2 |
| D14 | Compatibility privacy: no PII in `compatibility_checks`, 256-bit token `public_id`, results only via `SECURITY DEFINER` lookup, no public SELECT | Short shareable id + public SELECT by id (rejected — enumerable) | Proposed in schema v2 |
| D15 | Media licensing evidence columns + publish-gate enforcement (app-level) instead of a hard DB CHECK | Hard CHECK on `commercial_use_allowed` (rejected — blocks legitimate drafting; licensing is a human judgement) | Proposed in schema v2 |

## 11. Open questions for the owner (decisions needed before Phase 1)

1. **Repository visibility:** private (current) or public? The repo is private now; flipping to public is a one-click change but must be a deliberate decision (a public repo exposes code, not secrets — secrets are never in the repo either way).
2. **Supabase project:** create a new Supabase project for TechBoto, or use an existing one? Credentials to be provided via the secure flow, never in chat.
3. **Sanity project:** create a new Sanity project, or reuse an existing one?
4. **Vercel:** connect the repository to Vercel now, or after Phase 1? (Preview deployments need the connection; production deployment always needs separate approval.)
5. **Webfont:** self-hosted Inter (or similar) vs system font stack? No decision blocks Phase 1.
6. **Product data sourcing:** the single biggest open item. There is no product data yet. Options: manual curation from manufacturer spec sheets (slow, highest accuracy), manufacturer feeds/APIs where available, licensed data providers. This needs a decision before Phase 2 seed data is planned — see [IMAGE_AND_DATA_SOURCES.md](IMAGE_AND_DATA_SOURCES.md).
7. **Schema v2 review:** DATABASE_SCHEMA.md v2 (composite-FK category integrity, spec validation trigger, verification history, immutable rule versions, comparison junction table, audit log, media licensing evidence, compatibility privacy) is drafted and awaiting owner review. No migration is generated or applied until it is approved — see IMPLEMENTATION_PROGRESS.md.
