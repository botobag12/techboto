-- ============================================================================
-- TechBoto migration 0004 — product_sources, product_media,
-- product_relationships
-- ============================================================================
-- Purpose:
--   Create the provenance and media tables, and the typed links between
--   products. Also adds the foreign-key constraints that were deferred
--   from 0002/0003 because they reference tables created here.
-- Creates:
--   * Table public.product_sources
--   * Table public.product_media (licensing evidence columns, evidence
--     CHECK; review-due index is in 0010)
--   * Table public.product_relationships
--   * Deferred FKs: categories.image_id, brands.logo_media_id,
--     products.primary_media_id, product_specifications.source_id.
-- Depends on:
--   * 0001 (set_updated_at() helper)
--   * 0002 (categories, brands)
--   * 0003 (products, product_specifications).
-- Notes:
--   * The deferred media/source FKs use ON DELETE SET NULL: deleting a
--     media file or a source must not delete the product, brand,
--     category or specification value that referenced it; the link is
--     simply cleared.
--   * The primary-image licensing rule (a primary image must have
--     commercial_use_allowed = true before publication) is enforced at
--     the publish gate in the application, not by a hard database CHECK
--     — see DATABASE_SCHEMA.md §2.8. The database's job is to make the
--     evidence complete and queryable (the columns below and the
--     evidence CHECK).
--   * RLS is enabled on all three tables here; policies are in 0009.
-- Source:
--   DATABASE_SCHEMA.md §2.7 (product_sources), §2.8 (product_media),
--   §2.9 (product_relationships).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- product_sources
-- ---------------------------------------------------------------------------
CREATE TABLE public.product_sources (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  uuid        NOT NULL REFERENCES public.products (id) ON DELETE CASCADE,
  source_type text        NOT NULL,
  title       text        NOT NULL,
  url         text,
  publisher   text,
  accessed_at date,
  notes       text,
  created_by  uuid        REFERENCES auth.users (id),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT product_sources_type_check
    CHECK (source_type IN (
      'manufacturer_spec_sheet', 'manufacturer_website', 'manual',
      'press_release', 'licensed_provider', 'own_measurement'
    ))
);

COMMENT ON TABLE public.product_sources IS
  'Every fact on the platform traces to a source. Sources are recorded per product and per specification value.';
COMMENT ON COLUMN public.product_sources.url IS
  'Validated URL, nullable for offline sources.';
COMMENT ON COLUMN public.product_sources.accessed_at IS
  'Date the source was checked.';

ALTER TABLE public.product_sources ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_product_sources_set_updated_at ON public.product_sources;
CREATE TRIGGER trg_product_sources_set_updated_at
  BEFORE UPDATE ON public.product_sources
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- product_media
-- ---------------------------------------------------------------------------
CREATE TABLE public.product_media (
  id                    uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id            uuid        REFERENCES public.products (id) ON DELETE CASCADE,
  brand_id              uuid        REFERENCES public.brands (id),
  category_id           uuid        REFERENCES public.categories (id),
  media_type            text        NOT NULL,
  storage_path          text,
  original_url          text,
  alt_text              text        NOT NULL,
  caption               text,
  source_name           text        NOT NULL,
  creator               text,
  licence               text        NOT NULL,
  attribution_required  boolean     NOT NULL DEFAULT false,
  attribution_text      text,
  licence_verified_at   timestamptz,
  is_ai_generated       boolean     NOT NULL DEFAULT false,
  sort_order            integer     NOT NULL DEFAULT 0,
  is_primary            boolean     NOT NULL DEFAULT false,
  licence_evidence_url  text,
  permission_reference  text,
  commercial_use_allowed boolean,
  licence_expires_at    timestamptz,
  review_due_at         timestamptz,
  reviewed_by           uuid,
  created_by            uuid        REFERENCES auth.users (id),
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT product_media_type_check
    CHECK (media_type IN ('product_photo', 'lifestyle', 'logo', 'diagram', 'editorial')),
  -- Evidence must exist behind a commercial-use claim. NULL means
  -- unknown and is never treated as allowed.
  CONSTRAINT product_media_evidence_check
    CHECK (commercial_use_allowed IS NOT TRUE
        OR licence_evidence_url IS NOT NULL
        OR permission_reference IS NOT NULL)
);

COMMENT ON TABLE public.product_media IS
  'All images and media, with licensing recorded. This is the audit registry required by the image policy.';
COMMENT ON COLUMN public.product_media.licence_verified_at IS
  'Schema v2. When the licence was last verified, and by whom (see reviewed_by). Replaces the v1 verified_at date column — no migration has been applied yet, so there is nothing to migrate.';
COMMENT ON COLUMN public.product_media.commercial_use_allowed IS
  'Schema v2. true = confirmed commercial use is allowed; false = not allowed; NULL = unknown. NULL never means yes — the application must treat unknown as not allowed.';
COMMENT ON COLUMN public.product_media.licence_evidence_url IS
  'Schema v2. Link to the evidence for the licence: licence terms page, press-kit terms, or the permission email/file where the licence was granted.';
COMMENT ON COLUMN public.product_media.permission_reference IS
  'Schema v2. Reference to the permission itself, e.g. "Canon press-kit permission, email 2026-11-20, ref CPK-4417" or an internal file reference.';
COMMENT ON COLUMN public.product_media.review_due_at IS
  'Schema v2. When this licence must be re-checked; set by the admin when a licence is time-limited or needs periodic review. Partial index in 0010 drives the admin review queue.';
COMMENT ON COLUMN public.product_media.is_ai_generated IS
  'AI images are never used as product photos.';
COMMENT ON COLUMN public.product_media.storage_path IS
  'Supabase Storage path, e.g. products/<slug>/main.webp. Uploads go through a signed-URL flow; direct public bucket writes are disabled.';

-- NOTE: reviewed_by references public.user_accounts, created in 0006.
-- The foreign key is added in 0006 once user_accounts exists. Until
-- then the column exists without the constraint; no media rows can be
-- inserted before 0006 in a fresh migration run anyway (0006 runs
-- before any application traffic or seed that references it).

ALTER TABLE public.product_media ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_product_media_set_updated_at ON public.product_media;
CREATE TRIGGER trg_product_media_set_updated_at
  BEFORE UPDATE ON public.product_media
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- product_relationships
-- ---------------------------------------------------------------------------
CREATE TABLE public.product_relationships (
  id                 uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id         uuid        NOT NULL REFERENCES public.products (id) ON DELETE CASCADE,
  related_product_id uuid        NOT NULL REFERENCES public.products (id) ON DELETE CASCADE,
  relationship_type  text        NOT NULL,
  notes              text,
  created_by         uuid        REFERENCES auth.users (id),
  created_at         timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT product_relationships_type_check
    CHECK (relationship_type IN (
      'alternative', 'accessory', 'successor',
      'predecessor', 'bundle', 'compatible_with'
    )),
  CONSTRAINT product_relationships_unique
    UNIQUE (product_id, related_product_id, relationship_type),
  CONSTRAINT product_relationships_not_self
    CHECK (product_id <> related_product_id)
);

COMMENT ON TABLE public.product_relationships IS
  'Typed links between products: alternatives, accessories, successors, bundles. Used for "similar products", "works with" suggestions and comparison suggestions.';

ALTER TABLE public.product_relationships ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Deferred foreign keys from 0002 / 0003
-- ---------------------------------------------------------------------------
-- product_media now exists, so the media references deferred from 0002
-- and 0003 can be constrained. ON DELETE SET NULL: removing a media
-- file must not delete the product, brand or category that used it.
ALTER TABLE public.categories
  ADD CONSTRAINT categories_image_id_fk
  FOREIGN KEY (image_id) REFERENCES public.product_media (id)
  ON DELETE SET NULL;

ALTER TABLE public.brands
  ADD CONSTRAINT brands_logo_media_id_fk
  FOREIGN KEY (logo_media_id) REFERENCES public.product_media (id)
  ON DELETE SET NULL;

ALTER TABLE public.products
  ADD CONSTRAINT products_primary_media_id_fk
  FOREIGN KEY (primary_media_id) REFERENCES public.product_media (id)
  ON DELETE SET NULL;

-- product_sources now exists, so the specification source link deferred
-- from 0003 can be constrained. ON DELETE SET NULL: removing a source
-- must not delete the specification value; the value stays, unlinked.
ALTER TABLE public.product_specifications
  ADD CONSTRAINT product_specifications_source_id_fk
  FOREIGN KEY (source_id) REFERENCES public.product_sources (id)
  ON DELETE SET NULL;
