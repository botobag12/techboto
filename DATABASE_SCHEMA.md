# TechBoto — Database Schema

**Schema version: 2.0 — revised 2026-12-09. Status: proposed, awaiting owner review before any migration is generated or applied.** No migration files exist yet for v2; the planned migration list is in §5.

PostgreSQL via Supabase. All tables use `uuid` primary keys (`gen_random_uuid()`), `created_at timestamptz DEFAULT now()`, and `updated_at timestamptz DEFAULT now()` (maintained by a trigger). All timestamps are UTC. Money is never stored as a float; price values use `numeric(12,2)` with a currency code.

## Changelog — schema v2 (2026-12-09)

The architecture was approved by the owner on 2026-12-09 with its direction retained (shared product model, typed specifications, source tracking, compatibility rules, Supabase RLS, migration structure). These eight improvements were requested before any migration is generated or applied. Nothing else in v1 was redesigned.

1. **Product category integrity (§2.2, §2.4).** `product_types` gains `UNIQUE (id, category_id)`; `products` gains a composite foreign key `(product_type_id, category_id) REFERENCES product_types (id, category_id)`, so a product's category can never disagree with its product type's category. Enforced declaratively by the database, on every write path.
2. **Specification validation (§2.5, §2.6, §8).** A `BEFORE INSERT OR UPDATE` trigger function validates every `product_specifications` row against its definition: exactly one typed value column populated and matching the definition's `data_type` (including ISO-date validation for `date`), enum membership, JSON list shape and element type, and specification ownership via a denormalised `product_type_id` with a composite foreign key. A matching Zod contract is documented for the server side (§8); the trigger is the last line of defence.
3. **Product verification history (§2.17).** New table `product_verification_history` records every `verification_status` change with previous/new status, reviewer, timestamp, notes and source. A trigger on `products` writes the row automatically, so history is complete even for direct SQL edits.
4. **Compatibility rule versioning (§2.10, §2.12).** Rules are immutable once active: edits create a new version row (`version`, `valid_from`, `valid_to`, `superseded_by`, `status`) instead of updating in place. `compatibility_checks` stores the evaluated rule version IDs **and** a frozen JSONB snapshot of the exact rules evaluated plus a `rules_version_hash`, so old results stay explainable and auditable.
5. **Saved comparison normalisation (§2.15, §2.18).** The `product_ids uuid[]` array on `saved_comparisons` is replaced by a `saved_comparison_items` junction table (comparison, product, position). Ordering, referential integrity and queryability are now enforced by the database; items are inserted in the same transaction as the comparison.
6. **Admin audit logging (§2.19).** New table `admin_audit_log` (actor, action, table, record, previous/new values, IP, user agent, timestamp). A generic trigger on the seven admin-managed tables logs row-level changes; application-level logging covers actions the trigger cannot see (logins, role changes, bulk operations). Rows are append-only and immutable.
7. **Media licensing evidence (§2.8).** `product_media` gains `licence_evidence_url`, `permission_reference`, `commercial_use_allowed` (nullable — NULL means unknown, never assumed yes), `licence_verified_at`, `licence_expires_at`, `review_due_at` and `reviewed_by`, plus an index on `review_due_at` for the admin review queue. A primary product image must have `commercial_use_allowed = true`; this is enforced at the publish gate in the application and surfaced by a dashboard view, not by a hard database CHECK (§2.8 explains why).
8. **Compatibility privacy (§2.12).** `compatibility_checks` contains no personal information by design (device snapshots hold spec values only). Anonymous rows have `user_id NULL`. The short shareable `public_id` is replaced by a 256-bit random token (`encode(gen_random_bytes(32), 'hex')`). Anonymous results are no longer directly `SELECT`-able by the `anon` role; they are returned only through a `SECURITY DEFINER` function that takes the token and returns that single row, with no list endpoint, and the lookup endpoint is rate-limited.

Conventions:

- Slugs are unique per table scope stated, lowercase, URL-safe, generated from the name/model and checked for collisions on insert.
- `status` on products is `draft | published | archived`. Only `published` rows are publicly readable.
- `verification_status` on products is `unverified | pending | verified | disputed`.
- Soft delete is not used at launch; `archived` status covers removal from public view. Destructive deletes require owner approval and are admin-only.
- Every table that stores user-generated or admin-entered content has `created_by uuid REFERENCES auth.users(id)`.
- **Session context for triggers.** Admin Route Handlers set per-transaction context with `SET LOCAL` before writes that need attribution: `app.current_user_id`, `app.client_ip`, `app.user_agent`, `app.verification_note`. Triggers read these with `current_setting(..., true)` and fall back to `auth.uid()` where applicable, else NULL. See §9 for the mechanism and its Supabase caveat.
- **No PII in compatibility results.** `compatibility_checks` and `device_profiles.specs` store specification values only — no names, emails, IP addresses or free-text identifiers. The check request's device `name` field (if supplied) is display-only and is never persisted.

## 1. Entity-relationship overview

```
categories ──< product_types ──< products ──< product_specifications
     │               │              │  │  │           │
     │               │              │  │  └───────────┘
     │               │              │  │
     │               │              ├──< product_sources
     │               │              ├──< product_media
     │               │              ├──< product_relationships (self-ref)
     │               │              ├──< price_records
     │               │              └──< product_verification_history
     │               │
     │               └──< specification_definitions ──< product_specifications
     │
     └──< compatibility_rules (versioned) ──> compatibility_checks
                                                  │   │
                                                  │   └──< device_profiles (via user)
                                                  │
brands ──< products                               │
                                                   │
auth.users ──< user_accounts ──< saved_comparisons ──< saved_comparison_items
     │              │                 │
     │              └──< device_profiles
     │              └──< compatibility_checks
     │
     └──< reported_data_issues ──> products

admin_audit_log ── logs row changes on products, product_specifications,
                   compatibility_rules, categories, brands,
                   product_types, product_media (via trigger) plus
                   application-level actions (logins, role changes,
                   bulk operations, publish/verify)
```

## 2. Tables

### 2.1 `categories`

Top-level browseable categories. Five seeded at launch; new categories are added by admin, never by code change.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK, `gen_random_uuid()` |
| `name` | text | NOT NULL, unique. e.g. "Photography and Camera Equipment" |
| `slug` | text | NOT NULL, unique. e.g. `photography` |
| `short_name` | text | e.g. "Photography" |
| `description` | text | Category introduction (short; long-form intro lives in Sanity) |
| `icon_key` | text | Key into the icon set, e.g. `camera` |
| `image_id` | uuid | FK → `product_media.id`, nullable (category hero image) |
| `sort_order` | int | NOT NULL, default 0 |
| `is_active` | boolean | NOT NULL, default true |
| `created_at` / `updated_at` | timestamptz | |

**RLS:** public `SELECT` where `is_active = true`. `INSERT/UPDATE/DELETE` admin role only (service-role client, server-side).

### 2.2 `product_types`

Product types within a category (e.g. "Mirrorless camera" under Photography). The segment lock for comparisons is enforced at this level.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `category_id` | uuid | NOT NULL, FK → `categories.id` ON DELETE CASCADE |
| `name` | text | NOT NULL. e.g. "Mirrorless camera" |
| `slug` | text | NOT NULL, unique within category (`UNIQUE(category_id, slug)`) |
| `description` | text | |
| `segment` | text | Optional segment label, e.g. "Entry-level", "Professional" (informational; it no longer gates comparisons since the 2026-12-10 category-level rule) |
| `sort_order` | int | NOT NULL, default 0 |
| `is_active` | boolean | NOT NULL, default true |
| `created_at` / `updated_at` | timestamptz | |

Constraints: `UNIQUE (category_id, slug)`; `UNIQUE (id, category_id)` — required as the target of the composite foreign key from `products` (§2.4). The second constraint is redundant with the primary key in logical terms (an `id` alone is already unique), but PostgreSQL requires an explicit unique index on the exact column set a foreign key references.

**RLS:** public `SELECT` where `is_active = true` (via join to active category). Admin-only writes.

### 2.3 `brands`

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `name` | text | NOT NULL, unique. e.g. "Canon" |
| `slug` | text | NOT NULL, unique |
| `description` | text | Short brand summary |
| `website_url` | text | Manufacturer homepage; validated URL |
| `country_of_origin` | text | ISO country code, nullable |
| `logo_media_id` | uuid | FK → `product_media.id`, nullable |
| `is_active` | boolean | NOT NULL, default true |
| `created_at` / `updated_at` | timestamptz | |

**RLS:** public `SELECT` where `is_active = true`. Admin-only writes.

### 2.4 `products`

The central table. One row per product. All category-specific data lives in `product_specifications`; this table holds only common fields.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `category_id` | uuid | NOT NULL, FK → `categories.id` |
| `product_type_id` | uuid | NOT NULL. Part of the composite FK below; effectively immutable after creation (see guard trigger) |
| `brand_id` | uuid | NOT NULL, FK → `brands.id` |
| `name` | text | NOT NULL. e.g. "EOS R6 Mark II" |
| `model` | text | NOT NULL. Manufacturer model number/code |
| `slug` | text | NOT NULL, unique. e.g. `canon-eos-r6-mark-ii` |
| `tagline` | text | One-line summary, nullable |
| `description` | text | Short description (long-form editorial lives in Sanity) |
| `release_date` | date | Nullable; only when verified |
| `status` | text | NOT NULL, default `draft`. `draft \| published \| archived` |
| `verification_status` | text | NOT NULL, default `unverified`. `unverified \| pending \| verified \| disputed` |
| `verified_at` | timestamptz | Nullable; set when an admin marks verified |
| `verified_by` | uuid | FK → `auth.users(id)`, nullable |
| `price_position` | text | Nullable. `cheaper \| similar \| more_expensive \| unavailable` — relative indicator only, never an exact price |
| `primary_media_id` | uuid | FK → `product_media.id`, nullable |
| `search_vector` | tsvector | Generated column from name + model + brand + description; GIN index |
| `created_by` | uuid | FK → `auth.users(id)` |
| `created_at` / `updated_at` | timestamptz | |

**Category integrity (v2).** The pair `(product_type_id, category_id)` is a composite foreign key:

```sql
CONSTRAINT products_type_category_fk
  FOREIGN KEY (product_type_id, category_id)
  REFERENCES product_types (id, category_id)
```

This makes it impossible, at the database level, for a product's category to disagree with its product type's category — no write path (admin UI, Route Handler, bulk import, direct SQL) can create the mismatch, because the foreign key is checked on every insert and update. The direct `category_id → categories.id` foreign key is kept as well: it documents the relationship for query tooling and guarantees the category row exists even if the product type were ever removed.

**Why a composite foreign key and not a trigger.** A trigger that checks the category on insert/update is code that must be written, tested and remembered — and it can be disabled, bypassed by a bulk load, or simply forgotten on a new write path. A foreign key is declarative: it is enforced by PostgreSQL itself on every write, cannot be skipped by application code, and the query planner can use it. Triggers are used in this schema only where a foreign key cannot express the rule (cross-table value validation, §2.6; audit history, §2.17, §2.19).

**Immutability guard on `product_type_id`.** Changing a product's type after creation would orphan its specification rows (they belong to the old type's definitions — see §2.6). A `BEFORE UPDATE` trigger raises an error if `OLD.product_type_id IS DISTINCT FROM NEW.product_type_id`. Re-typing a product is therefore a deliberate data-migration operation (delete and re-enter its specifications under the new type), not an ordinary edit. The admin UI does not offer a product-type field on the edit form.

Indexes: `slug` (unique), `(category_id, status)`, `(brand_id, status)`, `search_vector` (GIN), `model` (trgm, for model-number search).

**RLS:** public `SELECT` where `status = 'published'`. Authenticated users may `SELECT` their own drafts? No — drafts are admin-only. Admin role: full access via service-role client server-side (RLS bypasses only in the admin client, never in the browser).

### 2.5 `specification_definitions`

Defines which specifications exist for a product type, their data type, unit and display rules. This is what makes category-specific specs possible without five separate schemas.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `product_type_id` | uuid | NOT NULL, FK → `product_types.id` ON DELETE CASCADE |
| `key` | text | NOT NULL. Machine key, e.g. `sensor_size`, `drive_bays`, `power_delivery_w` |
| `label` | text | NOT NULL. Display label, e.g. "Sensor size" |
| `area` | text | NOT NULL. Grouping for spec tables, e.g. "Imaging", "Power", "Connectivity" |
| `data_type` | text | NOT NULL. `text \| number \| boolean \| enum \| date \| list` |
| `unit` | text | Nullable. Display unit, e.g. "MP", "mm", "W", "GB" |
| `enum_values` | jsonb | Allowed values when `data_type = 'enum'`; null otherwise |
| `list_element_type` | text | **v2.** Required when `data_type = 'list'`; `text \| number`. Declares the type of every element of the list value. Null otherwise |
| `is_comparable` | boolean | NOT NULL, default true. False = shown on product page, excluded from difference calculations |
| `is_key_spec` | boolean | NOT NULL, default false. True = shown on cards and in the "biggest differences" shortlist |
| `higher_is_better` | boolean | Nullable. Null = no direction (e.g. sensor size is categorical); used by the comparison engine to decide which product "leads" |
| `difference_threshold_pct` | numeric(5,2) | Nullable. Minimum relative difference worth flagging, e.g. 5.00 for battery capacity |
| `display_order` | int | NOT NULL, default 0 |
| `help_text` | text | Plain-language explanation of the spec, shown as a tooltip |
| `created_at` / `updated_at` | timestamptz | |

Constraints: `UNIQUE (product_type_id, key)`; `UNIQUE (id, product_type_id)` — required as the target of the composite foreign key from `product_specifications` (§2.6). Definition-level `CHECK`s:

```sql
CHECK (data_type IN ('text', 'number', 'boolean', 'enum', 'date', 'list')),
CHECK (data_type = 'enum'   AND enum_values IS NOT NULL
    OR data_type <> 'enum'  AND enum_values IS NULL),
CHECK (data_type = 'list'   AND list_element_type IN ('text', 'number')
    OR data_type <> 'list'  AND list_element_type IS NULL),
CHECK (enum_values IS NULL OR jsonb_typeof(enum_values) = 'array')
```

These make an inconsistent definition unrepresentable: an `enum` without its allowed values, or a `list` without its element type, cannot be inserted.

**RLS:** public `SELECT` (definitions are not sensitive). Admin-only writes.

### 2.6 `product_specifications`

One row per (product, specification definition). Values are stored in typed columns — never as free text — so the comparison engine can compute margins and the compatibility engine can evaluate rules.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `product_id` | uuid | NOT NULL, FK → `products.id` ON DELETE CASCADE |
| `product_type_id` | uuid | **v2.** NOT NULL, FK → `product_types.id`. Denormalised from `products.product_type_id` by a trigger (see below); exists so the composite foreign key to `specification_definitions` can enforce specification ownership |
| `spec_definition_id` | uuid | NOT NULL. Part of the composite FK below |
| `value_text` | text | For `text` / `enum` / `date` (date stored as `YYYY-MM-DD`) |
| `value_number` | numeric | For `number`; stored in the definition's canonical unit |
| `value_boolean` | boolean | For `boolean` |
| `value_json` | jsonb | For `list` values only (a JSON array; e.g. supported RAID modes) |
| `value_display` | text | Optional display override, e.g. "24.2 MP" vs stored 24.2; used when the raw value needs formatting |
| `source_id` | uuid | FK → `product_sources.id`, nullable — the source this value came from |
| `is_verified` | boolean | NOT NULL, default false |
| `created_at` / `updated_at` | timestamptz | |

Constraints: `UNIQUE (product_id, spec_definition_id)`. **Specification ownership (v2)** is enforced by the composite foreign key:

```sql
CONSTRAINT product_specs_definition_fk
  FOREIGN KEY (spec_definition_id, product_type_id)
  REFERENCES specification_definitions (id, product_type_id)
```

A specification row can only reference a definition that belongs to the product's own product type. The denormalised `product_type_id` is maintained by a `BEFORE INSERT OR UPDATE` trigger that sets it from `products.product_type_id` for the row's `product_id` — application code never writes this column, so it cannot drift from the product. Combined with the §2.4 guard that forbids changing a product's type, the ownership chain (product → type → definition) cannot be broken.

**Value validation (v2).** A `CHECK` constraint cannot see the definition row, so the typed-value rules are enforced by a `BEFORE INSERT OR UPDATE` trigger function, `validate_product_specification()`. It raises an exception (rejecting the write) unless **all** of the following hold:

1. **Exactly one value column is populated**, and it is the column for the definition's `data_type`:
   - `text`, `enum`, `date` → `value_text` only;
   - `number` → `value_number` only;
   - `boolean` → `value_boolean` only;
   - `list` → `value_json` only.
   All other value columns must be NULL.
2. **Enum membership:** when `data_type = 'enum'`, `value_text` must be an element of the definition's `enum_values` array. An enum definition with an empty `enum_values` array is representable (the CHECK only forbids NULL) and rejects every value — that is the "no allowed values" state the validation tests exercise (V24).
3. **Date shape:** when `data_type = 'date'`, `value_text` must match `YYYY-MM-DD` and be a real calendar date.
4. **List shape:** when `data_type = 'list'`, `value_json` must be a JSON array, and every element must have the type declared in the definition's `list_element_type` (`string` for `text`, `number` for `number`). An empty array is allowed (it means "none of these").
5. **Ownership:** enforced by the composite foreign key above; the trigger additionally verifies that the row's `product_type_id` matches the product's, as a defence in depth.

Trigger sketch (the migration file carries the final, tested version):

```sql
CREATE OR REPLACE FUNCTION public.validate_product_specification()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  def RECORD;
  elem jsonb;
BEGIN
  SELECT * INTO def FROM public.specification_definitions
   WHERE id = NEW.spec_definition_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'unknown specification definition %', NEW.spec_definition_id;
  END IF;

  -- exactly one value column, matching data_type
  IF def.data_type IN ('text', 'enum', 'date') THEN
    IF NEW.value_text IS NULL OR NEW.value_number IS NOT NULL
       OR NEW.value_boolean IS NOT NULL OR NEW.value_json IS NOT NULL THEN
      RAISE EXCEPTION 'spec % requires value_text only', def.key;
    END IF;
  ELSIF def.data_type = 'number' THEN
    IF NEW.value_number IS NULL OR NEW.value_text IS NOT NULL
       OR NEW.value_boolean IS NOT NULL OR NEW.value_json IS NOT NULL THEN
      RAISE EXCEPTION 'spec % requires value_number only', def.key;
    END IF;
  ELSIF def.data_type = 'boolean' THEN
    IF NEW.value_boolean IS NULL OR NEW.value_text IS NOT NULL
       OR NEW.value_number IS NOT NULL OR NEW.value_json IS NOT NULL THEN
      RAISE EXCEPTION 'spec % requires value_boolean only', def.key;
    END IF;
  ELSIF def.data_type = 'list' THEN
    IF NEW.value_json IS NULL OR NEW.value_text IS NOT NULL
       OR NEW.value_number IS NOT NULL OR NEW.value_boolean IS NOT NULL THEN
      RAISE EXCEPTION 'spec % requires value_json only', def.key;
    END IF;
  END IF;

  -- enum membership
  IF def.data_type = 'enum'
     AND NOT (def.enum_values @> to_jsonb(NEW.value_text)) THEN
    RAISE EXCEPTION 'value % is not an allowed value for spec %',
      NEW.value_text, def.key;
  END IF;

  -- date shape
  IF def.data_type = 'date' THEN
    BEGIN
      PERFORM NEW.value_text::date;
    EXCEPTION WHEN OTHERS THEN
      RAISE EXCEPTION 'value % is not a valid date for spec %',
        NEW.value_text, def.key;
    END;
  END IF;

  -- list shape and element types
  IF def.data_type = 'list' THEN
    IF jsonb_typeof(NEW.value_json) <> 'array' THEN
      RAISE EXCEPTION 'spec % requires a JSON array', def.key;
    END IF;
    FOR elem IN SELECT value FROM jsonb_array_elements(NEW.value_json) LOOP
      IF def.list_element_type = 'text' AND jsonb_typeof(elem.value) <> 'string' THEN
        RAISE EXCEPTION 'list element for spec % must be text', def.key;
      END IF;
      IF def.list_element_type = 'number' AND jsonb_typeof(elem.value) <> 'number' THEN
        RAISE EXCEPTION 'list element for spec % must be a number', def.key;
      END IF;
    END LOOP;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_product_specification
  BEFORE INSERT OR UPDATE ON public.product_specifications
  FOR EACH ROW EXECUTE FUNCTION public.validate_product_specification();
```

The server-side Zod contract that mirrors these rules is documented in §8. The database trigger and the Zod schema are tested against the same fixture set, so the two layers cannot silently drift apart.

**RLS:** public `SELECT` only for rows whose product is `published` (enforced via a join-based policy or a `security definer` view — see §4). Admin-only writes.

### 2.7 `product_sources`

Every fact on the platform traces to a source. Sources are recorded per product and per specification value.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `product_id` | uuid | NOT NULL, FK → `products.id` ON DELETE CASCADE |
| `source_type` | text | NOT NULL. `manufacturer_spec_sheet \| manufacturer_website \| manual \| press_release \| licensed_provider \| own_measurement` |
| `title` | text | NOT NULL. e.g. "EOS R6 Mark II specifications" |
| `url` | text | Validated URL, nullable for offline sources |
| `publisher` | text | e.g. "Canon" |
| `accessed_at` | date | Date the source was checked |
| `notes` | text | |
| `created_by` | uuid | FK → `auth.users(id)` |
| `created_at` / `updated_at` | timestamptz | |

**RLS:** public `SELECT` for sources of published products. Admin-only writes.

### 2.8 `product_media`

All images and media, with licensing recorded. This is the audit registry required by the image policy.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `product_id` | uuid | FK → `products.id` ON DELETE CASCADE, nullable (brand/category images have no product) |
| `brand_id` | uuid | FK → `brands.id`, nullable |
| `category_id` | uuid | FK → `categories.id`, nullable |
| `media_type` | text | NOT NULL. `product_photo \| lifestyle \| logo \| diagram \| editorial` |
| `storage_path` | text | Supabase Storage path, e.g. `products/<slug>/main.webp` |
| `original_url` | text | Source URL where the file came from, nullable |
| `alt_text` | text | NOT NULL for public images; descriptive alt text required |
| `caption` | text | |
| `source_name` | text | NOT NULL. e.g. "Canon media resources", "Unsplash" |
| `creator` | text | Photographer/creator name where known |
| `licence` | text | NOT NULL. e.g. "Manufacturer media use", "Unsplash Licence", "CC BY 4.0" |
| `attribution_required` | boolean | NOT NULL, default false |
| `attribution_text` | text | Exact attribution string when required |
| `licence_verified_at` | timestamptz | **v2.** When the licence was last verified, and by whom (see `reviewed_by`). Replaces the v1 `verified_at` date column — no migration has been applied yet, so there is nothing to migrate; one timestamped column is the single record of verification |
| `is_ai_generated` | boolean | NOT NULL, default false. AI images are never used as product photos |
| `sort_order` | int | NOT NULL, default 0 |
| `is_primary` | boolean | NOT NULL, default false |
| `licence_evidence_url` | text | **v2.** Link to the evidence for the licence: licence terms page, press-kit terms, or the permission email/file where the licence was granted |
| `permission_reference` | text | **v2.** Reference to the permission itself, e.g. "Canon press-kit permission, email 2026-11-20, ref CPK-4417" or an internal file reference |
| `commercial_use_allowed` | boolean | **v2.** Nullable. `true` = confirmed commercial use is allowed; `false` = not allowed; `NULL` = unknown. NULL never means yes — the application must treat unknown as not allowed |
| `licence_expires_at` | timestamptz | **v2.** Nullable. When the permission expires, if it has an expiry |
| `review_due_at` | timestamptz | **v2.** Nullable. When this licence must be re-checked; set by the admin when a licence is time-limited or needs periodic review |
| `reviewed_by` | uuid | **v2.** FK → `user_accounts.id`, nullable. Who last verified the licence |
| `created_by` | uuid | FK → `auth.users(id)` |
| `created_at` / `updated_at` | timestamptz | |

Constraints (v2): evidence must exist behind a commercial-use claim —

```sql
CHECK (commercial_use_allowed IS NOT TRUE
    OR licence_evidence_url IS NOT NULL
    OR permission_reference IS NOT NULL)
```

Index (v2): `CREATE INDEX idx_product_media_review_due ON product_media (review_due_at) WHERE review_due_at IS NOT NULL;` — drives the admin dashboard's licence review queue.

**Licensing rule and why it is not a database CHECK.** A product's primary image must have `commercial_use_allowed = true` before the product can be published. This is enforced at the **publish gate** in the application (`POST /api/admin/products/[id]/publish` refuses to publish while the primary image's `commercial_use_allowed` is not `true`, unless an explicit override with a recorded reason is supplied — the override itself is audit-logged, §2.19), and it is surfaced by a dashboard view that lists primary media where `commercial_use_allowed IS NOT true`, or `review_due_at <= now()`, or `licence_expires_at <= now()`.

A hard database `CHECK` is the wrong tool for this rule: licensing status can legitimately be pending or unknown while a product is still a draft, and a CHECK cannot distinguish "drafting, evidence still being gathered" from "about to be published with an unlicensed image". Licensing is also a legal judgement made by a person, not a data-integrity invariant the database can decide. The database's job is to make the evidence complete and queryable (the columns and the evidence `CHECK` above); the application's job is to enforce the rule at the one moment it matters — publication.

**RLS:** public `SELECT` for media of published products / active brands / active categories. Admin-only writes. Uploads go through a signed-URL flow; direct public bucket writes are disabled.

### 2.9 `product_relationships`

Typed links between products: alternatives, accessories, successors, bundles. Used for "similar products", "works with" suggestions and comparison suggestions.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `product_id` | uuid | NOT NULL, FK → `products.id` ON DELETE CASCADE |
| `related_product_id` | uuid | NOT NULL, FK → `products.id` ON DELETE CASCADE |
| `relationship_type` | text | NOT NULL. `alternative \| accessory \| successor \| predecessor \| bundle \| compatible_with` |
| `notes` | text | |
| `created_by` | uuid | FK → `auth.users(id)` |
| `created_at` | timestamptz | |

Constraints: `UNIQUE(product_id, related_product_id, relationship_type)`; `CHECK (product_id <> related_product_id)`.

**RLS:** public `SELECT` where both products are published. Admin-only writes.

### 2.10 `compatibility_rules`

The compatibility engine's data. Each rule tests one feature of a product against the user's device profile. Rules are data, not code — adding a rule never requires a deploy.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `category_id` | uuid | NOT NULL, FK → `categories.id` |
| `product_type_id` | uuid | FK → `product_types.id`, nullable (null = applies to all types in the category) |
| `feature_key` | text | NOT NULL. e.g. `usb_standard`, `lens_mount`, `matter_support` |
| `feature_label` | text | NOT NULL. Display label, e.g. "USB standard" |
| `rule_type` | text | NOT NULL. `exact_match \| set_includes \| set_intersects \| numeric_min \| numeric_max \| numeric_range \| boolean_required` |
| `expected_value` | jsonb | The required value(s), in canonical units. Semantics depend on `rule_type` |
| `is_mandatory` | boolean | NOT NULL, default false. Mandatory failure forces overall Incompatible |
| `weight` | numeric(4,2) | NOT NULL, default 1.00. Used only for the optional fit score |
| `pass_text` | text | Explanation shown when the feature passes |
| `fail_text` | text | Explanation shown when the feature fails |
| `unknown_text` | text | Explanation shown when information is missing |
| `conditional_text` | text | Explanation shown for a conditional result |
| `version` | int | **v2.** NOT NULL, default 1. Monotonically increasing per (category, product type, feature) — see versioning below |
| `status` | text | **v2.** NOT NULL, default `draft`. `draft \| active \| superseded \| retired`. **Replaces the v1 `is_active` boolean** — a boolean cannot express the lifecycle of a versioned rule, and two flags would be two sources of truth |
| `valid_from` | timestamptz | **v2.** Set when the version becomes `active`; NULL while `draft` |
| `valid_to` | timestamptz | **v2.** Set when the version is superseded or retired; NULL while `active` or `draft` |
| `superseded_by` | uuid | **v2.** FK → `compatibility_rules.id`, nullable. The version that replaced this one |
| `created_by` | uuid | FK → `auth.users(id)` |
| `created_at` / `updated_at` | timestamptz | |

**Rule versioning (v2).** A rule version is immutable once it is `active`: an edit never updates the row in place. Editing a rule means creating a new version row (same category, product type and feature key, `version` + 1, `status = 'draft'`), reviewing it, and then activating it in a single transaction that also retires the old version (`status = 'superseded'`, `valid_to = now()`, `superseded_by = <new id>`). Draft rows may be edited freely; they have never been used to evaluate a check.

Immutability is enforced by a `BEFORE UPDATE` trigger that rejects any change to an `active` (or `superseded`/`retired`) row except changes to `status`, `valid_to` and `superseded_by` — the three columns the versioning operation itself writes. The trigger also rejects `DELETE` of any version that has ever been `active`.

Lifecycle invariants (enforced by `CHECK`s):

```sql
CHECK (status IN ('draft', 'active', 'superseded', 'retired')),
CHECK (status = 'active'     AND valid_from IS NOT NULL AND valid_to IS NULL
    OR status = 'superseded' AND valid_to IS NOT NULL AND superseded_by IS NOT NULL
    OR status = 'retired'    AND valid_to IS NOT NULL
    OR status = 'draft'),
CHECK (valid_to IS NULL OR valid_to >= valid_from)
```

Exactly one active version per feature, enforced by a partial unique index. Note that `product_type_id` is nullable (NULL = rule applies to all types in the category), and PostgreSQL treats NULLs as distinct in a unique index — so the index uses `COALESCE` to a fixed zero UUID for the category-wide case:

```sql
CREATE UNIQUE INDEX uq_compatibility_rules_active
  ON compatibility_rules (
    category_id,
    COALESCE(product_type_id, '00000000-0000-0000-0000-000000000000'::uuid),
    feature_key
  ) WHERE status = 'active';

CREATE UNIQUE INDEX uq_compatibility_rules_version
  ON compatibility_rules (
    category_id,
    COALESCE(product_type_id, '00000000-0000-0000-0000-000000000000'::uuid),
    feature_key, version
  );
```

The engine loads only `status = 'active'` rules. Old versions stay in the table forever (unless a retention decision is made by the owner in future) so that any historical check can be traced to the exact rule text that produced it.

**RLS:** public `SELECT` where `status = 'active'`. Admin-only writes.

### 2.11 `device_profiles`

A user's existing device, saved for reuse across compatibility checks.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `user_id` | uuid | NOT NULL, FK → `auth.users(id)` ON DELETE CASCADE |
| `name` | text | NOT NULL. User-given name, e.g. "My MacBook Pro 14" |
| `category_id` | uuid | NOT NULL, FK → `categories.id` |
| `product_id` | uuid | FK → `products.id`, nullable — set when the device is a product in our database |
| `specs` | jsonb | NOT NULL, default `{}`. Key/value map of the device's specifications, using the same keys as `specification_definitions` |
| `is_primary` | boolean | NOT NULL, default false |
| `created_at` / `updated_at` | timestamptz | |

**RLS:** owner-only. `SELECT/INSERT/UPDATE/DELETE` where `auth.uid() = user_id`. No public access. No admin read except via service-role client for support (logged).

### 2.12 `compatibility_checks`

A saved compatibility check result. Created by the engine; shareable by URL.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `public_id` | text | **v2.** NOT NULL, unique. A 256-bit random token: `encode(gen_random_bytes(32), 'hex')` — 64 hexadecimal characters. Replaces the v1 short id (`chk_9f2kx7`, ~40 bits of entropy, enumerable). The token is the share URL's identifier and is unguessable; it is generated server-side, never by the client |
| `user_id` | uuid | FK → `auth.users(id)`, nullable (anonymous checks allowed; anonymous rows have `user_id NULL`) |
| `product_id` | uuid | NOT NULL, FK → `products.id` |
| `device_profile_id` | uuid | FK → `device_profiles.id`, nullable |
| `device_snapshot` | jsonb | NOT NULL. The device specs as evaluated (frozen at check time). Specification values only — no names, emails, IP addresses or free-text identifiers |
| `product_snapshot` | jsonb | NOT NULL. The product specs as evaluated (frozen at check time) |
| `rule_version_ids` | uuid[] | **v2.** NOT NULL, default `'{}'`. The exact `compatibility_rules.id` values evaluated (see §2.10) |
| `rules_snapshot` | jsonb | **v2.** NOT NULL. The full text of the evaluated rules, frozen at check time: per rule, `feature_key`, `rule_type`, `expected_value`, `is_mandatory`, `weight`, the four explanation texts and `version` |
| `rules_version_hash` | text | **v2.** NOT NULL. SHA-256 hex of the canonical JSON of `rules_snapshot`, computed by the Route Handler when the check is saved. The results endpoint recomputes it to verify the snapshot has not been altered |
| `overall_status` | text | NOT NULL. `compatible \| conditional \| incompatible \| unknown` |
| `fit_score` | int | Nullable. 0–100 weighted fit score; never presented as a probability |
| `feature_results` | jsonb | NOT NULL. Per-feature results: `[{feature_key, status, detail, explanation}]` |
| `is_public` | boolean | NOT NULL, default true for anonymous checks (results are shareable by link; no personal data is stored in them) |
| `created_at` | timestamptz | |

The v1 `rules_version` text column is replaced by the three v2 columns above. **Why both version IDs and a frozen snapshot:** the IDs let an admin join back to the rule history table and see which version was live and what replaced it; the snapshot is self-contained evidence that survives even if rule rows are later purged, archived, or the rule schema itself changes. A result must be re-explainable from its own stored data alone, without depending on rows that may no longer exist.

**Privacy (v2).** This table contains no personal information by design:

- No column holds a name, email address, IP address or user-agent string. `device_snapshot` holds specification values keyed by `specification_definitions.key` only. When a check uses a saved device profile, the snapshot stores the profile's specs, not its user-given name. The check request's device `name` field (API_DOCUMENTATION.md §3) is display-only and is dropped by the Route Handler before the insert.
- Anonymous rows have `user_id NULL` and are not linked to any identity.
- The 256-bit token replaces the short public id precisely because a short id can be enumerated: an attacker could walk sequential or short random ids and read other people's results. A 64-hex-character token cannot be enumerated in practice.
- The token is not a substitute for access control on private checks: a token lookup returns the row only when `is_public = true`. A check with `is_public = false` is returned only to its owner.

**RLS and access (v2).** Anonymous results are **not** directly `SELECT`-able by the `anon` role — the v1 policy ("public `SELECT` by `public_id` where `is_public`") is removed. Instead, a single row is returned only through a `SECURITY DEFINER` function:

```sql
CREATE OR REPLACE FUNCTION public.get_compatibility_check(p_token text)
RETURNS SETOF public.compatibility_checks
LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT * FROM public.compatibility_checks
   WHERE public_id = p_token AND is_public = true;
$$;
```

The Route Handler calls this function (RPC) with the token from the URL. The function can return at most the one row matching the token; there is no list endpoint and no way to enumerate checks. The lookup endpoint (`GET /api/compatibility/results/[id]`) is rate-limited per IP (see SECURITY.md §6), so even a token-guessing attack is throttled. Owners may `SELECT` their own rows (`auth.uid() = user_id`). `INSERT` is service-role only (the Route Handler, after validation). No `UPDATE`/`DELETE` from the client; owners delete their own checks through a dedicated endpoint that verifies ownership server-side.

### 2.13 `price_records`

Price data, when collected from permitted sources. Exact prices are never shown publicly at launch; this table exists so the data is recorded correctly from day one.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `product_id` | uuid | NOT NULL, FK → `products.id` ON DELETE CASCADE |
| `merchant_name` | text | NOT NULL |
| `merchant_url` | text | |
| `price` | numeric(12,2) | NOT NULL |
| `currency` | text | NOT NULL, ISO 4217 code, e.g. `USD`, `GBP` |
| `collected_at` | timestamptz | NOT NULL |
| `source_type` | text | NOT NULL. `affiliate_feed \| authorised_api \| manual_entry` |
| `permission_reference` | text | Reference to the agreement/permission that allows this data |
| `affiliate_link` | text | Nullable; populated only when affiliate permission exists |
| `is_active` | boolean | NOT NULL, default true |
| `created_at` | timestamptz | |

**RLS:** no public access. Admin/service-role only. The public price-position indicator on `products` is derived from this table server-side, never by exposing rows.

### 2.14 `user_accounts`

Profile data beyond what Supabase Auth stores. One row per auth user, created on signup.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK, FK → `auth.users(id)` ON DELETE CASCADE |
| `display_name` | text | |
| `role` | text | NOT NULL, default `user`. `user \| editor \| admin` |
| `country_code` | text | ISO code, nullable — used for regional defaults only |
| `marketing_opt_in` | boolean | NOT NULL, default false |
| `created_at` / `updated_at` | timestamptz | |

**RLS:** owner-only read/update of their own row (`auth.uid() = id`). Role changes are admin-only and only via the service-role client — a user can never escalate their own role. Public read: none.

### 2.15 `saved_comparisons`

A user's saved comparison (2+ products). The products in a comparison live in `saved_comparison_items` (§2.18); this table holds only the comparison itself.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `public_id` | text | NOT NULL, unique. Shareable id, e.g. `cmp_7d2kx9` |
| `user_id` | uuid | NOT NULL, FK → `auth.users(id)` ON DELETE CASCADE |
| `title` | text | User-given title, nullable |
| `is_public` | boolean | NOT NULL, default false |
| `created_at` / `updated_at` | timestamptz | |

**v2 change:** the `product_ids uuid[]` array column is removed. The 2–4 product count is enforced by the Route Handler inside the same transaction that inserts the items (it counts the items before commit); the database guarantees uniqueness, ordering and referential integrity through the junction table, and a deferred constraint trigger for the count is a possible later hardening — it is not included at launch because it complicates partial states during multi-row inserts. A periodic integrity check (comparisons with fewer than 2 or more than 4 items) is listed in the admin dashboard's data-quality checks.

**RLS:** owner-only read/write. Public `SELECT` by `public_id` where `is_public = true`. (Note: the `public_id` here is a short shareable id for a user's own saved comparison, which the owner chose to share. It is not an anonymous result and it is not PII-bearing; the same enumeration concern as §2.12 does not apply in the same way, because a saved comparison contains only product references and a title. If the owner later wants the same treatment, the token scheme from §2.12 can be adopted for this table too — recorded as a future hardening option, not a launch requirement.)

### 2.16 `reported_data_issues`

User reports of incorrect product information. Public can submit; only admins can read and resolve.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `product_id` | uuid | NOT NULL, FK → `products.id` |
| `reporter_user_id` | uuid | FK → `auth.users(id)`, nullable (anonymous reports allowed) |
| `reporter_email` | text | Nullable; required when anonymous |
| `issue_type` | text | NOT NULL. `wrong_spec \| wrong_price \| wrong_image \| outdated \| other` |
| `field_key` | text | Which spec/field is wrong, nullable |
| `description` | text | NOT NULL |
| `status` | text | NOT NULL, default `open`. `open \| investigating \| resolved \| rejected` |
| `admin_notes` | text | |
| `resolved_by` | uuid | FK → `auth.users(id)`, nullable |
| `resolved_at` | timestamptz | |
| `created_at` / `updated_at` | timestamptz | |

**RLS:** public `INSERT` only (rate-limited at the Route Handler). `SELECT/UPDATE` admin role only. Reporters cannot read other people's reports.

### 2.17 `product_verification_history` — new in v2

A complete, append-only record of every verification status change on a product: who changed it, when, from what to what, why, and on what evidence. This is the audit trail behind the `verification_status` / `verified_at` / `verified_by` snapshot columns on `products`, which always show only the *current* state.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `product_id` | uuid | NOT NULL, FK → `products.id` ON DELETE CASCADE |
| `previous_status` | text | Nullable (NULL on the first recorded change). `unverified \| pending \| verified \| disputed` |
| `new_status` | text | NOT NULL. `unverified \| pending \| verified \| disputed` |
| `reviewed_by` | uuid | FK → `user_accounts.id`, nullable (NULL when the change was made without an identifiable reviewer, e.g. direct SQL — the row is still recorded) |
| `reviewed_at` | timestamptz | NOT NULL, default `now()` |
| `notes` | text | Reviewer note explaining the decision, nullable |
| `source_id` | uuid | FK → `product_sources.id`, nullable — the source the verification relied on, when there is one |
| `created_at` | timestamptz | |

Constraints: `CHECK (new_status IN ('unverified', 'pending', 'verified', 'disputed'))`, `CHECK (previous_status IS NULL OR previous_status IN ('unverified', 'pending', 'verified', 'disputed'))`. Index: `(product_id, reviewed_at DESC)` for the product's history view in the admin dashboard.

**How rows are written.** A trigger on `products` writes the row automatically — no application code path can forget it:

```sql
CREATE OR REPLACE FUNCTION public.record_verification_change()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.verification_status IS DISTINCT FROM NEW.verification_status THEN
    INSERT INTO public.product_verification_history
      (product_id, previous_status, new_status, reviewed_by, notes, source_id)
    VALUES (
      NEW.id,
      OLD.verification_status,
      NEW.verification_status,
      NULLIF(current_setting('app.current_user_id', true), '')::uuid,
      NULLIF(current_setting('app.verification_note', true), ''),
      NULLIF(current_setting('app.verification_source_id', true), '')::uuid
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_record_verification_change
  AFTER UPDATE OF verification_status ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.record_verification_change();
```

The Route Handler that changes a product's verification status sets `app.current_user_id`, `app.verification_note` and (optionally) `app.verification_source_id` with `SET LOCAL` in the same transaction before the `UPDATE` (see §9). Because the trigger fires on the table, history is complete even for changes made by direct SQL or a future bulk tool — in that case `reviewed_by` and `notes` are NULL, and the change is still recorded with its timestamp. History rows are never updated or deleted by the application; corrections are new status changes, which create new history rows.

**RLS:** admin-only `SELECT`. `INSERT` only via the trigger (table owner) — there is no `INSERT` policy for any role. No `UPDATE`/`DELETE` policies for anyone.

### 2.18 `saved_comparison_items` — new in v2

The products in a saved comparison, one row per product, in order. Replaces the `product_ids uuid[]` array that v1 kept on `saved_comparisons`.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `comparison_id` | uuid | NOT NULL, FK → `saved_comparisons.id` ON DELETE CASCADE |
| `product_id` | uuid | NOT NULL, FK → `products.id` ON DELETE CASCADE |
| `position` | int | NOT NULL. `CHECK (position >= 0)`. 0-based display order |
| `added_at` | timestamptz | NOT NULL, default `now()` |

Constraints: `UNIQUE (comparison_id, product_id)` — a product appears at most once per comparison; `UNIQUE (comparison_id, position)` — positions are unambiguous. Index on `(product_id)` for "which comparisons include this product".

**Why a junction table instead of an array.** An array column cannot have a foreign key, so a deleted product left a dangling UUID in saved comparisons; it cannot enforce uniqueness or ordering; and querying it ("all comparisons containing product X", "how many products does this comparison have") requires array operators instead of plain joins. The junction table gives the database all three: referential integrity (`ON DELETE CASCADE` removes the item cleanly when a product is deleted), a unique product per comparison, and an explicit, gapless `position` for ordering. The cost is that the application must insert the comparison and its items in a single transaction (and re-number positions on reorder) — a small, well-understood pattern, and the Route Handler already owns this write.

**RLS:** owner-only, mirroring `saved_comparisons` — `SELECT/INSERT/UPDATE/DELETE` where the parent comparison's `user_id = auth.uid()`. Public `SELECT` by the parent comparison's `public_id` where the parent `is_public = true` (via a join-based policy).

### 2.19 `admin_audit_log` — new in v2

An append-only, immutable log of administrative actions and row-level changes. This is the table SECURITY.md §7 already referenced; v2 defines it explicitly in the schema.

| Column | Type | Constraints / notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `actor_id` | uuid | FK → `user_accounts.id`, nullable (NULL for system-initiated actions; the trigger records the actor from session context where available, see below) |
| `action` | text | NOT NULL. `insert \| update \| delete \| publish \| unpublish \| verify \| role_change \| login \| logout \| bulk_operation` |
| `table_name` | text | NOT NULL. The table the action touched (NULL for actions with no table, e.g. `login`) |
| `record_id` | uuid | The primary key of the row changed, nullable for actions with no single row (e.g. `login`, `bulk_operation` — bulk operations record their scope in `new_values`) |
| `previous_values` | jsonb | Row contents before the change (`to_jsonb(OLD)`), NULL on insert |
| `new_values` | jsonb | Row contents after the change (`to_jsonb(NEW)`), NULL on delete |
| `ip_address` | inet | Client IP, when the Route Handler supplies it |
| `user_agent` | text | Client user agent, when supplied |
| `created_at` | timestamptz | NOT NULL, default `now()` |

Constraint: `CHECK (action IN ('insert', 'update', 'delete', 'publish', 'unpublish', 'verify', 'role_change', 'login', 'logout', 'bulk_operation'))`. New actions are added by migration, not by ad-hoc strings. Indexes: `(actor_id, created_at DESC)` and `(table_name, record_id, created_at DESC)` — the second supports "show me everything that ever happened to this product".

**Two complementary logging paths.**

1. **Trigger (row-level changes).** A generic trigger function, `audit_admin_change()`, is attached to the seven admin-managed tables — `products`, `product_specifications`, `compatibility_rules`, `categories`, `brands`, `product_types`, `product_media` — and fires `AFTER INSERT OR UPDATE OR DELETE`:

```sql
CREATE OR REPLACE FUNCTION public.audit_admin_change()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  v_actor uuid := NULLIF(current_setting('app.current_user_id', true), '')::uuid;
BEGIN
  INSERT INTO public.admin_audit_log
    (actor_id, action, table_name, record_id,
     previous_values, new_values, ip_address, user_agent)
  VALUES (
    COALESCE(v_actor, auth.uid()),
    lower(TG_OP),
    TG_TABLE_NAME,
    COALESCE((OLD).id, (NEW).id),
    CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) END,
    NULLIF(current_setting('app.client_ip', true), '')::inet,
    NULLIF(current_setting('app.user_agent', true), '')
  );
  RETURN COALESCE(NEW, OLD);
END;
$$;
```

The trigger is the tamper-evident record of *what changed*. It cannot be skipped by application code, and it fires for direct SQL edits too (with `actor_id` NULL when no session context was set — the change is still logged).

2. **Application-level logging (business actions).** The trigger cannot see logins, role changes, bulk operations, or the *meaning* of a change (e.g. that an `UPDATE` to `products.status` was a "publish"). The Route Handler therefore inserts explicit audit rows for: `login` / `logout`, `role_change`, `publish` / `unpublish` / `verify` (the business action, with the reason in `new_values`), and `bulk_operation` (with the operation's scope and affected count in `new_values`). These rows carry `actor_id` explicitly as a column value, so they do not depend on session state. A publish therefore produces two rows — the trigger's `update` row (the raw data change) and the app's `publish` row (the business action) — which is intentional: the admin activity view shows both, filterable by `action`.

**Immutability and RLS.** There are no `UPDATE` or `DELETE` policies on this table for anyone, including admins — an audit log that can be edited is not an audit log. Rows are inserted only by the trigger (table owner) and by the service-role client from Route Handlers; there is no `INSERT` policy for `anon` or `authenticated` roles. `SELECT` is admin-only. Retention (for example, deleting rows older than a defined period) is a separate, owner-approved scheduled purge performed directly against the database — never an admin UI action, and never by deleting through the application.

## 3. Category-specific specification definitions (examples)

These are the seed definitions for Phase 2. They are schema, not data — no product values are invented here. Values are entered only from verified manufacturer sources, with `product_sources` rows, during content population.

### 3.1 Cameras (product type: mirrorless camera)

| Key | Label | Area | Type | Unit | Comparable | Key spec | Higher better |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `sensor_size` | Sensor size | Imaging | enum | — | yes | yes | — |
| `sensor_resolution_mp` | Resolution | Imaging | number | MP | yes | yes | yes |
| `lens_mount` | Lens mount | Imaging | enum | — | yes | yes | — |
| `iso_min` / `iso_max` | ISO range | Imaging | number | — | yes | no | — |
| `max_video_resolution` | Max video resolution | Video | enum | — | yes | yes | — |
| `max_video_fps_4k` | Max frame rate at 4K | Video | number | fps | yes | no | yes |
| `has_ibis` | In-body stabilisation | Imaging | boolean | — | yes | no | — |
| `autofocus_points` | Autofocus points | Imaging | number | — | yes | no | yes |
| `continuous_fps` | Continuous shooting | Imaging | number | fps | yes | no | yes |
| `battery_life_shots` | Battery life (CIPA) | Power | number | shots | yes | no | yes |
| `weight_g` | Weight | Design | number | g | yes | no | no |
| `weather_sealed` | Weather sealing | Design | boolean | — | yes | no | — |
| `memory_card_slots` | Memory card slots | Storage | list | — | yes | no | — |
| `evf_resolution` | EVF resolution | Design | number | dots | yes | no | yes |

Enum values for `sensor_size`: `Full-frame`, `APS-C`, `Micro Four Thirds`, `Medium format`, `1-inch`. Enum values for `lens_mount` are brand-specific (e.g. `Canon RF`, `Nikon Z`, `Sony E`, `Fujifilm X`, `Micro Four Thirds`) and are seeded per brand during content population.

### 3.2 NAS devices (product type: NAS device)

| Key | Label | Area | Type | Unit | Comparable | Key spec | Higher better |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `drive_bays` | Drive bays | Storage | number | — | yes | yes | yes |
| `supported_drive_types` | Supported drive types | Storage | list | — | yes | yes | — |
| `drive_interface` | Drive interface | Storage | enum | — | yes | yes | — |
| `max_memory_gb` | Maximum memory | Hardware | number | GB | yes | no | yes |
| `cpu_model` | Processor | Hardware | text | — | no | no | — |
| `network_ports` | Network ports | Connectivity | list | — | yes | yes | — |
| `max_network_speed_gbps` | Max network speed | Connectivity | number | GbE | yes | no | yes |
| `supported_raid` | Supported RAID | Storage | list | — | yes | yes | — |
| `max_raw_capacity_tb` | Max raw capacity | Storage | number | TB | yes | no | yes |
| `usb_ports` | USB ports | Connectivity | list | — | yes | no | — |
| `pcie_slots` | PCIe expansion slots | Hardware | number | — | yes | no | yes |
| `noise_level_db` | Noise level | Design | number | dB | yes | no | no |

Enum values for `drive_interface`: `SATA`, `NVMe`, `SATA + NVMe`, `SAS`. List values for `supported_raid`: `RAID 0`, `RAID 1`, `RAID 5`, `RAID 6`, `RAID 10`, `SHR`, `JBOD`.

### 3.3 USB-C docks (product type: USB-C hub / Thunderbolt dock)

| Key | Label | Area | Type | Unit | Comparable | Key spec | Higher better |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `host_connection` | Host connection | Connectivity | enum | — | yes | yes | — |
| `usb_standard` | USB standard | Connectivity | enum | — | yes | yes | — |
| `thunderbolt_version` | Thunderbolt version | Connectivity | enum | — | yes | yes | — |
| `display_outputs` | Display outputs | Display | list | — | yes | yes | — |
| `max_displays` | Max external displays | Display | number | — | yes | yes | yes |
| `max_display_resolution` | Max display resolution | Display | enum | — | yes | no | — |
| `power_delivery_w` | Power delivery | Power | number | W | yes | yes | yes |
| `usb_a_ports` | USB-A ports | Connectivity | number | — | yes | no | yes |
| `usb_c_ports` | USB-C ports | Connectivity | number | — | yes | no | yes |
| `ethernet_speed` | Ethernet | Connectivity | enum | — | yes | no | — |
| `sd_card_reader` | SD card reader | Connectivity | boolean | — | yes | no | — |
| `os_support` | Operating-system support | Compatibility | list | — | yes | yes | — |
| `requires_driver` | Requires driver install | Compatibility | boolean | — | yes | no | — |

Enum values for `host_connection`: `USB-C`, `USB-C (Thunderbolt 3)`, `USB-C (Thunderbolt 4)`, `USB-A`, `USB-C / USB-A`. Enum values for `usb_standard`: `USB 3.2 Gen 1 (5 Gbps)`, `USB 3.2 Gen 2 (10 Gbps)`, `USB4 (40 Gbps)`, `Thunderbolt 3 (40 Gbps)`, `Thunderbolt 4 (40 Gbps)`.

### 3.4 Remaining categories (Phase 2 seed scope)

- **Assistive technology:** definitions depend on the product type (communication device, input device, software). Core keys: `connection_type`, `os_support`, `input_methods` (list), `output_methods` (list), `switch_access` (boolean), `eye_tracking` (boolean), `battery_life_hours`, `weight_g`, `mounting_options` (list). Exact definitions are drafted with the category's product types in Phase 2 — the table structure above already supports them.
- **Smart home:** core keys: `protocols` (list: Zigbee, Z-Wave, Thread, Wi-Fi, Bluetooth, Matter), `hub_required` (boolean), `matter_support` (boolean), `voice_assistants` (list), `power_source` (enum), `ip_rating` (enum), `operating_temperature_range` (text). Exact definitions are drafted with the category's product types in Phase 2.

## 4. RLS policy approach

Principles:

1. **RLS is enabled on every table.** No table is left without policies. The v2 tables (`product_verification_history`, `saved_comparison_items`, `admin_audit_log`) are included from the start — a new table is never created without its policies in the same migration.
2. **Public reads are narrow:** only `published` products, their specs/sources/media/relationships, active categories/types/brands, and active compatibility rules. Everything else requires authentication and/or a role.
3. **Writes never happen from the browser with the anon key** except: `reported_data_issues` insert (rate-limited), `saved_comparisons` / `saved_comparison_items` / `device_profiles` owner rows, and `compatibility_checks` insert via the Route Handler (service-role client, after server-side validation). All admin writes go through Route Handlers using the service-role client, with role checks in code — the service-role key is never sent to the browser.
4. **Role checks use `user_accounts.role`.** A `SECURITY DEFINER` helper function `public.current_user_role()` reads the caller's role; policies reference it. Role changes are admin-only via the service-role client.
5. **Owner-only tables** (`device_profiles`, `saved_comparisons`, `saved_comparison_items`, `user_accounts`) use `auth.uid() = user_id` (or `= id`) in every policy. `saved_comparison_items` policies join to the parent comparison for the ownership check.
6. **Spec visibility:** `product_specifications` public read is enforced through a policy that joins to `products` and requires `status = 'published'`. If the join policy proves awkward in practice, the fallback is a `security definer` view `public.product_specs_public` with the same filter — the decision is recorded in the migration that implements it.
7. **Audit:** admin writes are logged to `admin_audit_log` (append-only, service-role insert only, no update/delete policies for anyone) — see §2.19 and [SECURITY.md](SECURITY.md).
8. **Compatibility results are not enumerable.** There is no public `SELECT` policy on `compatibility_checks` at all. Anonymous results are returned only through the `SECURITY DEFINER` function `public.get_compatibility_check(p_token text)`, which returns at most the single row matching the token and `is_public = true`. Owners read their own rows. See §2.12.
9. **Table-level grants are a prerequisite, not an afterthought.** A policy controls which rows a role may see, but a role cannot touch a table at all without a `GRANT` — without one, every REST call returns 403 "permission denied for table …", including calls made with the service-role key (which bypasses RLS but not the privilege check). This was found on 2026-12-09 after 0001–0012 were applied: the migrations had policies but no table grants. Migration 0013 grants the privileges, mirroring the §4 policies exactly (least privilege): `anon` gets `SELECT` on the public catalogue tables and `INSERT` only on `reported_data_issues`; `authenticated` gets what its owner/admin policies allow and nothing more (no `INSERT` on `user_accounts`, `SELECT` only on `compatibility_checks`); `service_role` gets `ALL` on every table; `price_records` is service-role only. A grant never widens access beyond its policy.

## 5. Migrations

Migrations live in `supabase/migrations/` as numbered SQL files. **No migration files have been generated yet for v2** — the list below is the planned set, to be written and reviewed before any of it is applied. The owner must approve the revised schema before migration generation begins, and no migration is applied to a shared or production database without separate approval.

```
0001_enable_extensions.sql      -- pgcrypto, pg_trgm
0002_categories_brands.sql      -- categories, brands, product_types (incl. UNIQUE(id, category_id))
0003_products_specs.sql         -- products (composite FK, type-immutability guard),
                                -- specification_definitions (incl. list_element_type, definition CHECKs),
                                -- product_specifications (product_type_id, composite FK, validation trigger)
0004_sources_media_relationships.sql
                                -- product_sources, product_media (licensing evidence columns,
                                -- evidence CHECK, review-due index), product_relationships
0005_compatibility.sql          -- compatibility_rules (versioning columns, lifecycle CHECKs,
                                -- immutability trigger, active/version unique indexes),
                                -- compatibility_checks (token public_id, rule_version_ids,
                                -- rules_snapshot, rules_version_hash, get_compatibility_check function)
0006_users_saved.sql            -- user_accounts, device_profiles, saved_comparisons
                                -- (no product_ids array), saved_comparison_items
0007_prices_issues.sql          -- price_records, reported_data_issues
0008_audit_verification.sql     -- admin_audit_log + audit trigger on the seven admin tables,
                                -- product_verification_history + verification trigger,
                                -- session-context helper (see §9)
0009_rls_policies.sql           -- all policies per §4, incl. the three new tables
0010_indexes_search.sql         -- search_vector GIN, trgm, review-due, history indexes
0011_seed_categories_types.sql  -- the five categories + product types (no products)
0012_seed_spec_definitions.sql  -- §3 definitions (no product values)
0013_table_grants.sql           -- table-level GRANTs per §4 principle 9, mirroring the
                                -- 0009 policies (anon/authenticated least privilege,
                                -- service_role ALL on all 19 tables, price_records
                                -- service-role only)
```

Each migration is reviewed before it is applied. Migrations are never edited after they have been applied to the shared Supabase project; corrections are new migrations. Seed data contains categories, product types and spec definitions only — no invented products, prices or specification values.

## 6. Search

- `products.search_vector` is a generated `tsvector` (name, model, brand name via a denormalised `brand_name` column or a trigger, description) with a GIN index.
- Model-number search uses `pg_trgm` (`%` operator) on `products.model`.
- Spec-based filtering (e.g. "NAS with 4+ bays") is done by joining `product_specifications` on the relevant definition key and comparing `value_number` — this is why values are stored typed, not as text.
- Facets (brand, product type, key specs) are computed server-side from the filtered set.

## 7. Data population (Phase 2+)

No product data exists yet. Population order:

1. Categories, product types, spec definitions (seed migrations, §5).
2. Brands (admin entry, manufacturer websites as sources).
3. Products, one category at a time, each with at least one `product_sources` row and `verification_status = 'verified'` before publication. Unverified products stay `draft`. Every verification decision is recorded automatically in `product_verification_history` (§2.17).
4. Compatibility rules per category, reviewed by a second pair of eyes before activation (`status = 'active'`).

Nothing is published without a source. Nothing is invented. See [IMAGE_AND_DATA_SOURCES.md](IMAGE_AND_DATA_SOURCES.md).

## 8. Server-side validation contract (mirrors the database)

The database trigger in §2.6 is the last line of defence, not the first. Every write to `product_specifications` passes through a Route Handler that validates with Zod **before** any database call, using the same rules. The contract, in `src/lib/utils/validation.js` (with the per-domain schemas alongside it):

- **Load the definition first.** The handler fetches `specification_definitions` for the given `spec_definition_id` and rejects unknown ids with a 400. It also verifies the definition's `product_type_id` equals the target product's `product_type_id` — the same ownership rule the composite foreign key enforces — so the error message names the problem instead of surfacing a database error.
- **One typed value, matching `data_type`.** The Zod schema is built dynamically from the definition: `text`/`enum`/`date` accept a string (and only a string), `number` accepts a finite number, `boolean` a boolean, `list` an array. All other value fields must be absent — unknown fields are stripped, wrong types are rejected with a 400 and a generic message.
- **Enum membership** is checked against the definition's `enum_values` in Zod (`z.enum(...)` built from the array).
- **Date shape** is checked with a `YYYY-MM-DD` pattern plus a real-date check in Zod.
- **List shape** is checked element-by-element against the definition's `list_element_type` in Zod.
- **Ownership and category integrity** are re-checked server-side before insert (definition's type vs product's type; product's category vs its type's category) even though the foreign keys enforce them — so a bad request fails with a readable 400 rather than a 500.

**Keeping the two layers in sync.** The Zod schema and the trigger function are tested against the same fixture set (`tests/validation.test.js`): every fixture is submitted through the Zod schema and through the trigger (against a throwaway database), and both must accept or reject it identically. A fixture that passes one layer and fails the other is a test failure. When a rule changes, both layers change in the same commit.

The same principle applies elsewhere: the publish gate (§2.8), the comparison item count (§2.15) and the compatibility rule versioning flow (§2.10) are all validated in the Route Handler first and enforced by the database second, so a client that bypasses the UI still cannot write invalid data.

## 9. Session context for triggers (how `app.*` variables are set)

The audit trigger (§2.19) and the verification-history trigger (§2.17) read context with `current_setting('app.current_user_id', true)` (and `app.client_ip`, `app.user_agent`, `app.verification_note`, `app.verification_source_id`). These are PostgreSQL session settings, set with `SET LOCAL` — which only affects the current transaction, so the context can never leak into another request.

**The Supabase caveat, stated plainly.** `SET LOCAL` only works when the setting and the write happen in the same database session. The supabase-js client does not guarantee that across separate calls (each call may use a different pooled connection), so a Route Handler cannot reliably do `set_config(...)` in one call and the `UPDATE` in the next. There are two supported patterns, and the implementation must pick one per write path:

1. **Single-transaction pooled connection (recommended for admin mutations).** The Route Handler opens a transaction on a pooled Postgres connection (server-only `pg` client using the Supabase connection string), issues `SELECT set_config('app.current_user_id', $1, true), ...`, performs the write, and commits. The triggers see the context because everything runs in one session. This is the standard pattern for session-variable attribution.
2. **Single RPC that sets context and writes.** A Postgres function performs the `set_config` calls and the DML in one call, invoked via `supabase.rpc(...)`. This works with supabase-js but puts write logic into SQL functions, which is harder to test and review — use it only where a pooled connection is impractical.

Where neither pattern is used, the triggers still fire and still record the change — with `actor_id` / `reviewed_by` NULL and the change fully logged. **Application-level audit rows (§2.19) do not depend on session state at all** (the actor is passed explicitly as a column value), so the record of *who* performed a business action is never lost even if the trigger row's actor is NULL. `auth.uid()` is used as a fallback in the trigger when the write comes through a user session (anon key + JWT) rather than the service-role client.

A small helper, `set_audit_context(...)`, wraps pattern 1 so Route Handlers cannot forget a field: it sets all five variables in one call, and the admin write helpers call it before any mutation. Its use is covered by the Phase 2 tests.
