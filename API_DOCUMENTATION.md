# TechBoto — API Documentation

Planned server-side API surface. All routes are Next.js Route Handlers under `src/app/api/`. This document describes the intended contract; it is written before implementation so the frontend and admin can be built against it. Anything marked "planned" does not exist yet.

## 1. Conventions

- **Base:** same origin as the site (no separate API domain at launch).
- **Format:** JSON everywhere. Errors are `{ "error": "<code>", "message": "<plain-language message>" }` — never a stack trace.
- **Auth:** browser requests use the Supabase session cookie; server components and Route Handlers read it with `@supabase/ssr`. Admin routes require a session plus `role = admin` (or `editor` where noted).
- **Validation:** every write validates its body with a Zod schema before any database call. Unknown fields are stripped.
- **Rate limits:** public write endpoints are rate-limited (see SECURITY.md §6). Read endpoints are cacheable and not rate-limited at launch.
- **Versioning:** no version prefix at launch (single consumer: this site). If a public API is ever offered, it will be versioned (`/api/v1/...`) — not a launch concern.

## 2. Public read routes

### `GET /api/search`

Search products by name, brand, model number, category, product type or specification.

| Query param | Type | Notes |
| --- | --- | --- |
| `q` | string | Required. Full-text query (min 2 characters) |
| `category` | slug | Optional filter |
| `type` | slug | Optional filter (product type) |
| `brand` | slug | Optional filter |
| `spec.<key>` | string/number | Optional spec filter, e.g. `spec.drive_bays=4` (numeric min) |
| `sort` | string | `relevance` (default) \| `name` \| `newest` |
| `page` | int | Default 1 |
| `limit` | int | Default 20, max 50 |

Response: `{ "results": [ { "slug", "name", "model", "brand", "category", "product_type", "primary_image", "key_specs" } ], "total", "page", "pages" }`. Only `published` products are returned.

### `GET /api/products`

List products with filters (used by category pages and faceted browsing). Same filter params as search minus `q`; plus `status` (admin only — public callers always get `published`).

### `GET /api/products/[slug]`

Full product detail: product, brand, category, specifications grouped by area, sources, media, related products. 404 if the product is not published (or does not exist).

### `GET /api/compare`

Build a comparison from product slugs.

| Query param | Notes |
| --- | --- |
| `products` | Comma-separated slugs, 2–4. All must be the same category and product type, otherwise 400 with `error: "incompatible_types"` and an explanation. |

Response: `{ "products": [...], "areas": [ { "name", "leader", "rows": [ { "key", "label", "values": [...], "margin", "is_difference" } ] } ], "biggest_differences": [...], "verdict": { "summary", "basis" } }`. The verdict is a deterministic summary (which product leads in how many key areas), not a subjective judgement. See COMPATIBILITY_ENGINE.md-style transparency: the basis of any scoring is included in the response.

### `GET /api/categories` and `GET /api/brands`

List active categories (with product counts) and active brands (with product counts). Public, cacheable.

## 3. Compatibility routes

### `POST /api/compatibility/check`

Run a compatibility check. Anonymous allowed.

Request body:

```json
{
  "product_slug": "string (required)",
  "device_profile_id": "uuid (optional — saved profile)",
  "device": {
    "name": "string (optional)",
    "category_slug": "string (required if no device_profile_id)",
    "specs": { "usb_standard": "USB4", "thunderbolt_version": 4 }
  }
}
```

Only the specs the active rules need are required; the response lists any missing required inputs as `unknown` features rather than failing the request.

Response: `{ "check_id", "public_id", "overall_status", "fit_score", "features": [ { "feature_key", "label", "status", "explanation", "is_mandatory" } ], "unknown_questions": [...], "share_url" }`. `public_id` is the 64-character hex token from DATABASE_SCHEMA.md §2.12 — unguessable, and the only way to address an anonymous result.

The check is saved to `compatibility_checks` with frozen snapshots of the device and product specs, the evaluated rule version IDs (`rule_version_ids`), a frozen snapshot of the exact rules evaluated (`rules_snapshot`) and its hash (`rules_version_hash`). The device `name` field, if supplied, is display-only and is never stored — the stored snapshots contain specification values only, no personal information.

### `GET /api/compatibility/results/[id]`

Fetch a saved check by its token (`public_id`). The lookup goes through the `SECURITY DEFINER` function `public.get_compatibility_check(p_token text)`, which returns at most the single matching row where `is_public = true`; there is no list endpoint and the table has no public `SELECT` policy. Private checks (`is_public = false`) are returned only to their owner. The lookup endpoint is rate-limited per IP (see SECURITY.md §6).

### `GET /api/compatibility/workflows/[category]`

Return the category's workflow definition: the ordered list of questions/fields the form needs (field key, label, input type, options, required). The frontend renders the form from this definition — no hard-coded per-category forms.

## 4. User routes (authenticated)

### `POST /api/report-issue`

Report incorrect product information. Anonymous allowed (email required then); authenticated users are linked automatically. Rate-limited. Body: `{ "product_slug", "issue_type", "field_key?", "description", "reporter_email?" }`. Response: `{ "id", "status": "open" }`.

### Saved comparisons and device profiles

Handled through Supabase directly with RLS (owner-only rows) where possible, plus these Route Handlers for validation:

- `POST /api/account/comparisons` — save a comparison (2–4 product slugs). Returns `public_id` and share URL. Items are stored in `saved_comparison_items` (DATABASE_SCHEMA.md §2.18) with an explicit position; the comparison and its items are inserted in a single transaction, and the 2–4 count is enforced by the handler before commit.
- `DELETE /api/account/comparisons/[id]` — delete own comparison.
- `POST /api/account/devices` — save a device profile. Returns the profile id.
- `PUT /api/account/devices/[id]`, `DELETE /api/account/devices/[id]` — owner only.

## 5. Admin routes (admin role required)

All under `/api/admin/*`. Every route checks session + role before doing anything.

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/admin/products` | GET, POST | List (including drafts), create |
| `/api/admin/products/[id]` | GET, PUT, DELETE | Read, update, archive (delete requires owner approval in practice — see §7) |
| `/api/admin/products/[id]/publish` | POST | Publish / unpublish (body: `{ "status": "published" \| "draft" \| "archived" }`) |
| `/api/admin/products/[id]/verify` | POST | Set verification status (history recorded automatically in `product_verification_history`) |
| `/api/admin/specifications` | GET, POST | List/create spec definitions |
| `/api/admin/specifications/[id]` | PUT, DELETE | Update / remove definition |
| `/api/admin/categories` | GET, POST, PUT | Manage categories |
| `/api/admin/brands` | GET, POST, PUT | Manage brands |
| `/api/admin/compatibility-rules` | GET, POST | List/create rules |
| `/api/admin/compatibility-rules/[id]` | PUT, DELETE | Update / deactivate rule |
| `/api/admin/media` | POST | Request a signed upload URL (validated file type/size) |
| `/api/admin/reported-issues` | GET | List open issues |
| `/api/admin/reported-issues/[id]` | PUT | Update status / admin notes / resolve |
| `/api/admin/activity` | GET | Audit log (paginated) |
| `/api/admin/products/[id]/verification-history` | GET | Verification history for a product (`product_verification_history`, newest first) |
| `/api/admin/media/review-queue` | GET | Media needing licence review: primary images without `commercial_use_allowed = true`, or `review_due_at` / `licence_expires_at` reached |

All admin writes are audit-logged (see SECURITY.md §7).

## 6. Sanity (editorial) access

Editorial content is fetched from Sanity with GROQ from Server Components (`src/lib/sanity/queries.js`). There are no Next.js API routes for editorial content at launch — Sanity's own API serves Studio, and the site reads published content with the read token. A webhook for on-demand revalidation (`/api/revalidate`, secret-protected) is added in Phase 7.

## 7. Destructive operations

No API route performs an unrecoverable delete on its own. Product deletion is implemented as archiving (`status = 'archived'`); hard deletes require owner approval and are done directly against the database by an admin, with a backup taken first. This is deliberate.
