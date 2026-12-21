-- ============================================================================
-- TechBoto migration 0021 — catalogue completeness + product variants
-- ============================================================================
-- REVIEW BEFORE APPLYING. Additive only; preserves all existing data,
-- slugs and routes. Apply after 0019/0020.
--
-- Purpose:
--   "Every smart-home brand and product in the world" is only
--   manageable if completeness is measured per brand against the
--   brand's own official catalogue, and regional SKUs are explicit
--   variant records instead of duplicate product pages.
--
-- Model:
--   * public.products stays one row per distinct model (canonical
--     /products/[slug]). Colour/pack-size differences are variants,
--     never separate indexable pages.
--   * public.product_variants holds regional/electrical/radio SKUs:
--     model code, countries sold, voltage, plug, Z-Wave frequency
--     region, server region. Compatibility reads variants: a model
--     verified in one country is not "worldwide".
--   * public.brand_catalogue_coverage records, per brand, how many
--     current models the official catalogue lists (expected), when
--     that was last audited and by whom. Coverage percentages are
--     INTERNAL operations data: no anon grant, never rendered in
--     UI/API/marketing (no public listing totals).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Product variants (regional SKUs of one canonical model)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_variants (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      uuid NOT NULL REFERENCES public.products (id) ON DELETE CASCADE,
  variant_key     text NOT NULL, -- stable slug-ish key, e.g. 'eu-230v-type-f'
  model_code      text,          -- manufacturer SKU / article number
  name_suffix     text,          -- e.g. 'EU', 'UK plug', '2-pack'
  countries       jsonb NOT NULL DEFAULT '[]'::jsonb, -- ISO alpha-2 codes sold in
  voltage         text,          -- e.g. '220-240V', '120V', 'USB-C 5V'
  plug_type       text,          -- e.g. 'Type G', 'Type F', 'Type A/B', 'none'
  radio_region    text,          -- Z-Wave: 'EU 868.42MHz', 'US 908.42MHz', ...
  server_region   text,          -- cloud account region lock, if any
  status          text NOT NULL DEFAULT 'current'
                  CHECK (status IN ('current', 'discontinued', 'announced')),
  source_url      text,          -- official page proving this variant
  last_verified_at timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT product_variants_product_key_unique UNIQUE (product_id, variant_key),
  CONSTRAINT product_variants_key_format
    CHECK (variant_key ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

CREATE INDEX IF NOT EXISTS idx_product_variants_product
  ON public.product_variants (product_id, status);

DROP TRIGGER IF EXISTS trg_product_variants_set_updated_at
  ON public.product_variants;
CREATE TRIGGER trg_product_variants_set_updated_at
  BEFORE UPDATE ON public.product_variants
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Brand catalogue coverage (internal completeness audit)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.brand_catalogue_coverage (
  brand_id        uuid PRIMARY KEY REFERENCES public.brands (id) ON DELETE CASCADE,
  official_catalogue_url text,   -- brand's own product listing page
  expected_current_models integer CHECK (expected_current_models >= 0),
  -- NULL expected = not audited yet; never guess a denominator.
  completeness_status text NOT NULL DEFAULT 'not-audited'
                  CHECK (completeness_status IN (
                    'not-audited', 'flagships-only', 'partial',
                    'substantially-complete', 'complete-current',
                    'legacy-only'
                  )),
  scope_notes     text,          -- e.g. 'global subset only; CN catalogue excluded'
  last_audited_at timestamptz,
  last_audited_by text,
  next_audit_due  date,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT brand_coverage_audit_recorded
    CHECK (
      completeness_status = 'not-audited'
      OR (last_audited_at IS NOT NULL AND last_audited_by IS NOT NULL)
    )
);

DROP TRIGGER IF EXISTS trg_brand_coverage_set_updated_at
  ON public.brand_catalogue_coverage;
CREATE TRIGGER trg_brand_coverage_set_updated_at
  BEFORE UPDATE ON public.brand_catalogue_coverage
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Internal summary: published/draft models vs expected denominator.
-- security_invoker so RLS of the underlying tables applies; granted
-- to service_role only (operations), never anon/authenticated.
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
  c.next_audit_due
FROM public.brands b
LEFT JOIN public.brand_catalogue_coverage c ON c.brand_id = b.id
LEFT JOIN public.products p ON p.brand_id = b.id
GROUP BY b.id, b.slug, b.name, c.completeness_status,
         c.expected_current_models, c.last_audited_at, c.next_audit_due;

-- ---------------------------------------------------------------------------
-- RLS + grants
-- ---------------------------------------------------------------------------
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_catalogue_coverage ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.product_variants TO service_role;
GRANT ALL ON public.brand_catalogue_coverage TO service_role;
GRANT SELECT ON public.brand_coverage_summary TO service_role;

-- Variants of published products are public facts (regional truth
-- belongs on the product page). Coverage stays internal.
DROP POLICY IF EXISTS product_variants_public_read ON public.product_variants;
CREATE POLICY product_variants_public_read
  ON public.product_variants
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_variants.product_id AND p.status = 'published'
    )
  );

GRANT SELECT ON public.product_variants TO anon, authenticated;
-- Deliberately NO grant/policy on brand_catalogue_coverage or the
-- summary view for anon/authenticated: internal counts stay internal.

COMMENT ON TABLE public.product_variants IS
  'Regional/electrical/radio SKUs of one canonical product model. Variants are explicit records, never duplicate indexable pages.';
COMMENT ON TABLE public.brand_catalogue_coverage IS
  'Internal per-brand completeness audit vs the official catalogue. Never rendered publicly; no public listing totals.';
