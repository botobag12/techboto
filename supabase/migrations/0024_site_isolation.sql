-- ============================================================================
-- TechBoto migration 0024 — one database, strict site isolation
-- ============================================================================
-- REVIEW BEFORE APPLYING. Idempotent and non-destructive: no rows are
-- deleted, truncated or re-keyed. Re-running this file is safe.
--
-- Isolation model (one Supabase database, one admin, many sections):
--   * categories.slug IS the site_key for catalogue data
--     ('smart-home', 'nas-storage', future sections likewise).
--   * products / product_types / compatibility_rules carry an explicit
--     site_key column, backfilled from their category and kept in sync
--     by trigger, so a row can never claim another section.
--   * specification_definitions scope through product_types;
--     product_specifications / product_sources / product_media /
--     price_records / reported_data_issues / product_variants scope
--     through their product.
--   * brands are shared identities: one row per real brand. A brand
--     belongs to a section only through its products there, so the
--     same brand can appear on Smart Home and NAS without duplicates.
--   * Directory staging/basic listings, discovery runs, external IDs,
--     brand coverage and analytics carry an explicit site_key, and
--     their uniqueness is per site: the same slug/identity may exist
--     once per section and never collides across sections.
--
-- Stop conditions: if any statement errors, stop, do not run later
-- files, and report the exact error. Nothing here needs a rollback
-- script because the whole file runs in one transaction.
-- ============================================================================

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. Explicit site_key columns (0023 columns re-ensured, new ones added)
-- ---------------------------------------------------------------------------
ALTER TABLE public.directory_staging_candidates
  ADD COLUMN IF NOT EXISTS site_key text NOT NULL DEFAULT 'smart-home';
ALTER TABLE public.directory_basic_listings
  ADD COLUMN IF NOT EXISTS site_key text NOT NULL DEFAULT 'smart-home';
ALTER TABLE public.privacy_analytics_daily_counts
  ADD COLUMN IF NOT EXISTS site_key text NOT NULL DEFAULT 'smart-home';
ALTER TABLE public.directory_discovery_runs
  ADD COLUMN IF NOT EXISTS site_key text NOT NULL DEFAULT 'smart-home';
ALTER TABLE public.directory_external_ids
  ADD COLUMN IF NOT EXISTS site_key text NOT NULL DEFAULT 'smart-home';
ALTER TABLE public.brand_catalogue_coverage
  ADD COLUMN IF NOT EXISTS site_key text NOT NULL DEFAULT 'smart-home';

ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS site_key text;
ALTER TABLE public.product_types
  ADD COLUMN IF NOT EXISTS site_key text;
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS site_key text;
ALTER TABLE public.compatibility_rules
  ADD COLUMN IF NOT EXISTS site_key text;

-- Backfill catalogue site_key from the owning category. Existing rows
-- keep their identity; only the new label is filled in.
UPDATE public.categories SET site_key = slug WHERE site_key IS NULL;
UPDATE public.product_types pt
   SET site_key = c.slug
  FROM public.categories c
 WHERE c.id = pt.category_id AND pt.site_key IS NULL;
UPDATE public.products p
   SET site_key = c.slug
  FROM public.categories c
 WHERE c.id = p.category_id AND p.site_key IS NULL;
UPDATE public.compatibility_rules r
   SET site_key = c.slug
  FROM public.categories c
 WHERE c.id = r.category_id AND r.site_key IS NULL;

-- External IDs inherit their owner's section where known.
UPDATE public.directory_external_ids e
   SET site_key = cand.site_key
  FROM public.directory_staging_candidates cand
 WHERE cand.id = e.candidate_id;
UPDATE public.directory_external_ids e
   SET site_key = c.slug
  FROM public.products p
  JOIN public.categories c ON c.id = p.category_id
 WHERE p.id = e.product_id;

ALTER TABLE public.categories ALTER COLUMN site_key SET NOT NULL;
ALTER TABLE public.product_types ALTER COLUMN site_key SET NOT NULL;
ALTER TABLE public.products ALTER COLUMN site_key SET NOT NULL;
ALTER TABLE public.compatibility_rules ALTER COLUMN site_key SET NOT NULL;

-- site_key is a slug, not a fixed enum: future sections need no
-- migration to exist, only a category row.
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'categories', 'product_types', 'products', 'compatibility_rules',
    'directory_staging_candidates', 'directory_basic_listings',
    'directory_discovery_runs', 'directory_external_ids',
    'brand_catalogue_coverage', 'privacy_analytics_daily_counts'
  ] LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_constraint
       WHERE conname = t || '_site_key_format'
    ) THEN
      EXECUTE format(
        'ALTER TABLE public.%I ADD CONSTRAINT %I CHECK (site_key ~ ''^[a-z0-9]+(-[a-z0-9]+)*$'')',
        t, t || '_site_key_format');
    END IF;
  END LOOP;
END $$;

-- ---------------------------------------------------------------------------
-- 2. Sync triggers: catalogue site_key always follows the category
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sync_category_site_key()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.site_key := NEW.slug;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_categories_site_key ON public.categories;
CREATE TRIGGER trg_categories_site_key
  BEFORE INSERT OR UPDATE OF slug, site_key ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.sync_category_site_key();

CREATE OR REPLACE FUNCTION public.sync_site_key_from_category()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_slug text;
BEGIN
  SELECT slug INTO v_slug FROM public.categories WHERE id = NEW.category_id;
  IF v_slug IS NULL THEN
    RAISE EXCEPTION 'unknown category % for site_key sync', NEW.category_id;
  END IF;
  NEW.site_key := v_slug;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_product_types_site_key ON public.product_types;
CREATE TRIGGER trg_product_types_site_key
  BEFORE INSERT OR UPDATE OF category_id, site_key ON public.product_types
  FOR EACH ROW EXECUTE FUNCTION public.sync_site_key_from_category();

DROP TRIGGER IF EXISTS trg_products_site_key ON public.products;
CREATE TRIGGER trg_products_site_key
  BEFORE INSERT OR UPDATE OF category_id, site_key ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.sync_site_key_from_category();

DROP TRIGGER IF EXISTS trg_compatibility_rules_site_key
  ON public.compatibility_rules;
CREATE TRIGGER trg_compatibility_rules_site_key
  BEFORE INSERT OR UPDATE OF category_id, site_key
  ON public.compatibility_rules
  FOR EACH ROW EXECUTE FUNCTION public.sync_site_key_from_category();

CREATE UNIQUE INDEX IF NOT EXISTS categories_site_key_unique
  ON public.categories (site_key);
CREATE INDEX IF NOT EXISTS idx_products_site_status
  ON public.products (site_key, status);
CREATE INDEX IF NOT EXISTS idx_product_types_site_slug
  ON public.product_types (site_key, slug);
CREATE INDEX IF NOT EXISTS idx_compatibility_rules_site_status
  ON public.compatibility_rules (site_key, status);
CREATE INDEX IF NOT EXISTS directory_runs_site_started_idx
  ON public.directory_discovery_runs (site_key, started_at DESC);
CREATE INDEX IF NOT EXISTS directory_external_ids_site_idx
  ON public.directory_external_ids (site_key, system);
CREATE INDEX IF NOT EXISTS brand_coverage_site_idx
  ON public.brand_catalogue_coverage (site_key);

-- ---------------------------------------------------------------------------
-- 3. Per-site uniqueness (create the per-site rule first, then drop the
--    old global rule; at no point is uniqueness unenforced)
-- ---------------------------------------------------------------------------
CREATE UNIQUE INDEX IF NOT EXISTS directory_candidates_site_identity_unique
  ON public.directory_staging_candidates (site_key, identity_key);
ALTER TABLE public.directory_staging_candidates
  DROP CONSTRAINT IF EXISTS directory_candidates_identity_unique;

CREATE UNIQUE INDEX IF NOT EXISTS directory_basic_site_entity_slug_unique
  ON public.directory_basic_listings (site_key, entity_type, slug);
ALTER TABLE public.directory_basic_listings
  DROP CONSTRAINT IF EXISTS directory_basic_listings_entity_slug_unique;

CREATE UNIQUE INDEX IF NOT EXISTS directory_external_ids_site_system_value_unique
  ON public.directory_external_ids (site_key, system, value);
ALTER TABLE public.directory_external_ids
  DROP CONSTRAINT IF EXISTS directory_external_ids_system_value_unique;

-- Analytics: one counter per (site, day, path_group).
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
      FROM pg_index i
      JOIN pg_class t ON t.oid = i.indrelid
      JOIN pg_namespace n ON n.oid = t.relnamespace
     WHERE n.nspname = 'public'
       AND t.relname = 'privacy_analytics_daily_counts'
       AND i.indisprimary
       AND NOT EXISTS (
         SELECT 1 FROM pg_attribute a
          WHERE a.attrelid = t.oid AND a.attname = 'site_key'
            AND a.attnum = ANY (i.indkey)
       )
  ) THEN
    ALTER TABLE public.privacy_analytics_daily_counts
      DROP CONSTRAINT privacy_analytics_daily_counts_pkey;
    ALTER TABLE public.privacy_analytics_daily_counts
      ADD CONSTRAINT privacy_analytics_daily_counts_pkey
      PRIMARY KEY (site_key, day, path_group);
  END IF;
END $$;

-- Brand coverage is per (brand, site): a shared brand is audited
-- separately for each section it appears in.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
      FROM pg_index i
      JOIN pg_class t ON t.oid = i.indrelid
      JOIN pg_namespace n ON n.oid = t.relnamespace
     WHERE n.nspname = 'public'
       AND t.relname = 'brand_catalogue_coverage'
       AND i.indisprimary
       AND NOT EXISTS (
         SELECT 1 FROM pg_attribute a
          WHERE a.attrelid = t.oid AND a.attname = 'site_key'
            AND a.attnum = ANY (i.indkey)
       )
  ) THEN
    ALTER TABLE public.brand_catalogue_coverage
      DROP CONSTRAINT brand_catalogue_coverage_pkey;
    ALTER TABLE public.brand_catalogue_coverage
      ADD CONSTRAINT brand_catalogue_coverage_pkey
      PRIMARY KEY (brand_id, site_key);
  END IF;
END $$;

-- Coverage summary counts only the products of its own section.
-- site_key is appended last so CREATE OR REPLACE VIEW stays legal.
CREATE OR REPLACE VIEW public.brand_coverage_summary
WITH (security_invoker = true) AS
SELECT
  b.id AS brand_id,
  b.slug AS brand_slug,
  b.name AS brand_name,
  c.completeness_status,
  c.expected_current_models,
  count(p.id) FILTER (WHERE p.status = 'published') AS published_models,
  count(p.id) FILTER (WHERE p.status = 'draft') AS draft_models,
  count(p.id) AS total_models,
  CASE
    WHEN c.expected_current_models IS NULL OR c.expected_current_models = 0
      THEN NULL
    ELSE round(
      100.0 * count(p.id) FILTER (WHERE p.status = 'published')
      / c.expected_current_models, 1)
  END AS published_coverage_pct,
  c.last_audited_at,
  c.next_audit_due,
  c.site_key AS site_key
FROM public.brands b
LEFT JOIN public.brand_catalogue_coverage c ON c.brand_id = b.id
LEFT JOIN public.products p
  ON p.brand_id = b.id
 AND (c.site_key IS NULL OR p.site_key = c.site_key)
GROUP BY b.id, b.slug, b.name, c.completeness_status,
         c.expected_current_models, c.last_audited_at, c.next_audit_due,
         c.site_key;

GRANT SELECT ON public.brand_coverage_summary TO service_role;

-- ---------------------------------------------------------------------------
-- 4. Cross-section guards (defence in depth behind the admin filters)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_relationship_same_category()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_from uuid;
  v_to uuid;
BEGIN
  SELECT category_id INTO v_from FROM public.products WHERE id = NEW.product_id;
  SELECT category_id INTO v_to FROM public.products WHERE id = NEW.related_product_id;
  IF v_from IS DISTINCT FROM v_to THEN
    RAISE EXCEPTION
      'product relationship crosses sections (% vs %); relationships stay inside one site',
      v_from, v_to;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_product_relationships_same_category
  ON public.product_relationships;
CREATE TRIGGER trg_product_relationships_same_category
  BEFORE INSERT OR UPDATE ON public.product_relationships
  FOR EACH ROW EXECUTE FUNCTION public.guard_relationship_same_category();

CREATE OR REPLACE FUNCTION public.guard_rule_type_category()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_category uuid;
BEGIN
  IF NEW.product_type_id IS NOT NULL THEN
    SELECT category_id INTO v_category
      FROM public.product_types WHERE id = NEW.product_type_id;
    IF v_category IS DISTINCT FROM NEW.category_id THEN
      RAISE EXCEPTION
        'compatibility rule product type belongs to another section';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_compatibility_rules_type_category
  ON public.compatibility_rules;
CREATE TRIGGER trg_compatibility_rules_type_category
  BEFORE INSERT OR UPDATE ON public.compatibility_rules
  FOR EACH ROW EXECUTE FUNCTION public.guard_rule_type_category();

CREATE OR REPLACE FUNCTION public.guard_media_section()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_product_category uuid;
  v_product_type uuid;
  v_type_category uuid;
BEGIN
  IF NEW.product_id IS NOT NULL THEN
    SELECT category_id, product_type_id
      INTO v_product_category, v_product_type
      FROM public.products WHERE id = NEW.product_id;
    IF NEW.category_id IS NOT NULL
       AND NEW.category_id IS DISTINCT FROM v_product_category THEN
      RAISE EXCEPTION 'media category does not match its product section';
    END IF;
    IF NEW.product_type_id IS NOT NULL
       AND NEW.product_type_id IS DISTINCT FROM v_product_type THEN
      RAISE EXCEPTION 'media product type does not match its product';
    END IF;
  END IF;
  IF NEW.product_type_id IS NOT NULL AND NEW.category_id IS NOT NULL THEN
    SELECT category_id INTO v_type_category
      FROM public.product_types WHERE id = NEW.product_type_id;
    IF v_type_category IS DISTINCT FROM NEW.category_id THEN
      RAISE EXCEPTION 'media product type belongs to another section';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- product_type_id arrives in 0020; guard only where the column exists.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'product_media'
       AND column_name = 'product_type_id'
  ) THEN
    DROP TRIGGER IF EXISTS trg_product_media_section ON public.product_media;
    CREATE TRIGGER trg_product_media_section
      BEFORE INSERT OR UPDATE ON public.product_media
      FOR EACH ROW EXECUTE FUNCTION public.guard_media_section();
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.guard_spec_source_product()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_source_product uuid;
BEGIN
  IF NEW.source_id IS NOT NULL THEN
    SELECT product_id INTO v_source_product
      FROM public.product_sources WHERE id = NEW.source_id;
    IF v_source_product IS DISTINCT FROM NEW.product_id THEN
      RAISE EXCEPTION
        'specification source belongs to another product';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_product_specs_source_product
  ON public.product_specifications;
CREATE TRIGGER trg_product_specs_source_product
  BEFORE INSERT OR UPDATE ON public.product_specifications
  FOR EACH ROW EXECUTE FUNCTION public.guard_spec_source_product();

COMMENT ON COLUMN public.products.site_key IS
  'Section this product belongs to; always equals its category slug (trigger-synced). Smart Home = smart-home, NAS = nas-storage.';
COMMENT ON COLUMN public.directory_basic_listings.site_key IS
  'Section this basic listing belongs to. Uniqueness is (site_key, entity_type, slug): the same slug may exist once per section.';
COMMENT ON COLUMN public.brand_catalogue_coverage.site_key IS
  'Section this coverage audit covers. A shared brand has one row per section it appears in.';

COMMIT;
