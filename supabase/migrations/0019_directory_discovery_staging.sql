-- ============================================================================
-- TechBoto migration 0019 — worldwide directory discovery staging
-- ============================================================================
-- REVIEW BEFORE APPLYING. Additive only; preserves all existing
-- data, slugs, routes and the two pending 0018 migrations (apply
-- those first, in the owner's chosen order, then this file).
--
-- Purpose:
--   Private staging for free-API discovery candidates, a quality-gate
--   record, external-ID de-duplication, and human-approved basic
--   listings. Detailed profiles live in Sanity (brandProfile /
--   productProfile) joined by slug to brands/products here.
--
-- Hard guarantees encoded in the schema:
--   * Staging tables have NO public policy and NO anon grant.
--   * A basic listing cannot be 'basic-approved' without a named
--     human approver + timestamp (CHECK constraint).
--   * Basic listings are noindex by construction (is_indexable is
--     generated false) and are excluded from sitemaps in code.
--   * Nothing here can set products.status / brands.is_active:
--     graduation to detailed is a separate human publish act in
--     Sanity + the existing admin publish gate.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Discovery runs (one operator/job execution against one source)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.directory_discovery_runs (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id     text NOT NULL,
  status        text NOT NULL DEFAULT 'running'
                CHECK (status IN ('running', 'completed', 'stopped', 'failed')),
  started_by    text NOT NULL, -- operator identity; never 'auto-publish'
  started_at    timestamptz NOT NULL DEFAULT now(),
  finished_at   timestamptz,
  candidates_seen integer NOT NULL DEFAULT 0 CHECK (candidates_seen >= 0),
  candidates_new  integer NOT NULL DEFAULT 0 CHECK (candidates_new >= 0),
  notes         text,
  CONSTRAINT directory_runs_no_autopublish
    CHECK (started_by <> 'auto-publish')
);

-- ---------------------------------------------------------------------------
-- Staging candidates (private; quality-gate decision recorded)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.directory_staging_candidates (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type     text NOT NULL CHECK (entity_type IN ('brand', 'product')),
  identity_key    text NOT NULL,
  name            text NOT NULL,
  slug            text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  brand_name      text,
  brand_slug      text,
  model           text,
  summary         text,
  product_type_slug text,
  ecosystems      jsonb NOT NULL DEFAULT '[]'::jsonb,
  countries       jsonb NOT NULL DEFAULT '[]'::jsonb, -- ISO alpha-2 codes
  headquarters    text,
  foundation_year integer CHECK (foundation_year BETWEEN 1500 AND 2100),
  official_website_url text,
  external_ids    jsonb NOT NULL DEFAULT '[]'::jsonb,
  sources         jsonb NOT NULL DEFAULT '[]'::jsonb, -- provenance, always kept
  source_id       text NOT NULL,
  status          text NOT NULL DEFAULT 'discovered'
                  CHECK (status IN (
                    'discovered', 'quarantined', 'basic-candidate',
                    'detailed-candidate', 'basic-approved',
                    'detailed-draft', 'detailed-published',
                    'rejected', 'archived'
                  )),
  quality_score   integer CHECK (quality_score BETWEEN 0 AND 100),
  quality_decision text CHECK (quality_decision IN (
                    'reject', 'quarantine', 'basic-candidate', 'detailed-candidate'
                  )),
  quality_blockers jsonb NOT NULL DEFAULT '[]'::jsonb,
  quality_warnings jsonb NOT NULL DEFAULT '[]'::jsonb,
  linked_brand_id   uuid REFERENCES public.brands (id),
  linked_product_id uuid REFERENCES public.products (id),
  sanity_document_id text, -- detailed profile id once drafted/published
  reviewed_by     text,
  reviewed_at     timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT directory_candidates_identity_unique UNIQUE (identity_key),
  CONSTRAINT directory_candidates_product_brand
    CHECK (entity_type = 'brand' OR brand_name IS NOT NULL),
  -- Public states require a recorded human review.
  CONSTRAINT directory_candidates_public_needs_human
    CHECK (
      status NOT IN ('basic-approved', 'detailed-published')
      OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)
    )
);

CREATE INDEX IF NOT EXISTS idx_directory_candidates_status
  ON public.directory_staging_candidates (status, entity_type);
CREATE INDEX IF NOT EXISTS idx_directory_candidates_slug
  ON public.directory_staging_candidates (entity_type, slug);

DROP TRIGGER IF EXISTS trg_directory_candidates_set_updated_at
  ON public.directory_staging_candidates;
CREATE TRIGGER trg_directory_candidates_set_updated_at
  BEFORE UPDATE ON public.directory_staging_candidates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- External IDs (de-duplication across sources; private)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.directory_external_ids (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id  uuid REFERENCES public.directory_staging_candidates (id) ON DELETE CASCADE,
  brand_id      uuid REFERENCES public.brands (id),
  product_id    uuid REFERENCES public.products (id),
  system        text NOT NULL, -- wikidata | matter-vid-pid | barcode | ...
  value         text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT directory_external_ids_system_value_unique UNIQUE (system, value),
  CONSTRAINT directory_external_ids_one_owner
    CHECK (num_nonnulls(candidate_id, brand_id, product_id) = 1)
);

-- ---------------------------------------------------------------------------
-- Basic listings (human-approved, source-labelled, always noindex)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.directory_basic_listings (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type     text NOT NULL CHECK (entity_type IN ('brand', 'product')),
  slug            text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name            text NOT NULL,
  brand_name      text,
  brand_slug      text,
  model           text,
  summary         text,
  product_type_slug text,
  ecosystems      jsonb NOT NULL DEFAULT '[]'::jsonb,
  countries       jsonb NOT NULL DEFAULT '[]'::jsonb,
  official_website_url text,
  sources         jsonb NOT NULL DEFAULT '[]'::jsonb,
  status          text NOT NULL DEFAULT 'draft'
                  CHECK (status IN ('draft', 'basic-approved', 'graduated', 'archived')),
  -- Generated, not settable: a basic listing can never be indexable.
  is_indexable    boolean GENERATED ALWAYS AS (false) STORED,
  approved_by     text,
  approved_at     timestamptz,
  graduated_to_slug text, -- detailed slug once graduated (same slug normally)
  candidate_id    uuid REFERENCES public.directory_staging_candidates (id),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT directory_basic_listings_entity_slug_unique
    UNIQUE (entity_type, slug),
  CONSTRAINT directory_basic_listings_approval
    CHECK (
      status <> 'basic-approved'
      OR (approved_by IS NOT NULL AND approved_at IS NOT NULL)
    ),
  CONSTRAINT directory_basic_listings_graduation
    CHECK (status <> 'graduated' OR graduated_to_slug IS NOT NULL),
  CONSTRAINT directory_basic_listings_product_brand
    CHECK (entity_type = 'brand' OR brand_name IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_directory_basic_listings_public
  ON public.directory_basic_listings (entity_type, slug)
  WHERE status = 'basic-approved';

DROP TRIGGER IF EXISTS trg_directory_basic_listings_set_updated_at
  ON public.directory_basic_listings;
CREATE TRIGGER trg_directory_basic_listings_set_updated_at
  BEFORE UPDATE ON public.directory_basic_listings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS + grants: staging private, basic listings public-read when approved
-- ---------------------------------------------------------------------------
ALTER TABLE public.directory_discovery_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.directory_staging_candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.directory_external_ids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.directory_basic_listings ENABLE ROW LEVEL SECURITY;

-- No policies on staging tables: service-role (operator job / admin
-- route handlers) only. Anon/authenticated get no grant at all.
GRANT ALL ON public.directory_discovery_runs TO service_role;
GRANT ALL ON public.directory_staging_candidates TO service_role;
GRANT ALL ON public.directory_external_ids TO service_role;
GRANT ALL ON public.directory_basic_listings TO service_role;

DROP POLICY IF EXISTS directory_basic_listings_public_read
  ON public.directory_basic_listings;
CREATE POLICY directory_basic_listings_public_read
  ON public.directory_basic_listings
  FOR SELECT TO anon, authenticated
  USING (status = 'basic-approved');

GRANT SELECT ON public.directory_basic_listings TO anon, authenticated;

COMMENT ON TABLE public.directory_staging_candidates IS
  'Private discovery staging. Quality gate recommends; humans approve. Never auto-published, never publicly readable.';
COMMENT ON TABLE public.directory_basic_listings IS
  'Human-approved basic listings. Always noindex (generated is_indexable=false), out of sitemap, source-labelled; graduate to Sanity detailed profile + Supabase catalogue.';
