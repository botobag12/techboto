-- ============================================================================
-- TechBoto migration 0002 — categories, brands, product_types
-- ============================================================================
-- Purpose:
--   Create the three catalogue root tables: the five top-level categories,
--   brands, and the product types that live inside a category.
-- Creates:
--   * Table public.categories
--   * Table public.brands
--   * Table public.product_types (including UNIQUE (id, category_id),
--     the target of the composite foreign key from products in 0003)
--   * BEFORE UPDATE updated_at triggers on all three tables.
-- Depends on:
--   * 0001 (set_updated_at() helper).
-- Notes:
--   * The media foreign keys (categories.image_id, brands.logo_media_id)
--     reference public.product_media, which is created in 0004. The
--     columns are created here (nullable, no constraint yet) and the
--     foreign-key constraints are added in 0004 once product_media
--     exists. This avoids a circular creation order.
--   * RLS is enabled on every table in this file (deny-by-default until
--     policies are created in 0009). The table owner / service-role
--     client bypasses RLS, so seed inserts in 0011/0012 are unaffected.
--   * Product types are the comparison segment lock: comparisons are
--     only meaningful within one product type (see ARCHITECTURE.md).
-- Source:
--   DATABASE_SCHEMA.md §2.1 (categories), §2.2 (product_types),
--   §2.3 (brands).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
CREATE TABLE public.categories (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text        NOT NULL UNIQUE,
  slug        text        NOT NULL UNIQUE,
  short_name  text,
  description text,
  icon_key    text,
  image_id    uuid,
  sort_order  integer     NOT NULL DEFAULT 0,
  is_active   boolean     NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.categories IS
  'Top-level browseable categories. Five seeded at launch; new categories are added by admin, never by code change.';
COMMENT ON COLUMN public.categories.image_id IS
  'FK to product_media.id (category hero image). Constraint added in 0004 once product_media exists.';
COMMENT ON COLUMN public.categories.icon_key IS
  'Key into the icon set, e.g. camera.';
COMMENT ON COLUMN public.categories.is_active IS
  'Inactive categories are hidden from public reads and navigation.';

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_categories_set_updated_at ON public.categories;
CREATE TRIGGER trg_categories_set_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- brands
-- ---------------------------------------------------------------------------
CREATE TABLE public.brands (
  id                uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name              text        NOT NULL UNIQUE,
  slug              text        NOT NULL UNIQUE,
  description       text,
  website_url       text,
  country_of_origin text,
  logo_media_id     uuid,
  is_active         boolean     NOT NULL DEFAULT true,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.brands IS
  'Manufacturers / brands. One row per brand; products reference it.';
COMMENT ON COLUMN public.brands.logo_media_id IS
  'FK to product_media.id (brand logo). Constraint added in 0004 once product_media exists.';
COMMENT ON COLUMN public.brands.country_of_origin IS
  'ISO country code, nullable.';
COMMENT ON COLUMN public.brands.website_url IS
  'Manufacturer homepage; validated URL.';

ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_brands_set_updated_at ON public.brands;
CREATE TRIGGER trg_brands_set_updated_at
  BEFORE UPDATE ON public.brands
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- product_types
-- ---------------------------------------------------------------------------
CREATE TABLE public.product_types (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid        NOT NULL REFERENCES public.categories (id) ON DELETE CASCADE,
  name        text        NOT NULL,
  slug        text        NOT NULL,
  description text,
  segment     text,
  sort_order  integer     NOT NULL DEFAULT 0,
  is_active   boolean     NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT product_types_category_slug_unique UNIQUE (category_id, slug),
  -- Required as the target of the composite foreign key from products
  -- (product_type_id, category_id) in 0003. Logically redundant with the
  -- primary key (id alone is already unique), but PostgreSQL requires an
  -- explicit unique index on the exact column set a foreign key
  -- references.
  CONSTRAINT product_types_id_category_unique UNIQUE (id, category_id)
);

COMMENT ON TABLE public.product_types IS
  'Product types within a category (e.g. Mirrorless camera under Photography). The segment lock for comparisons is enforced at this level.';
COMMENT ON COLUMN public.product_types.segment IS
  'Optional segment label used by the comparison same-class rule, e.g. Entry-level, Professional.';
COMMENT ON COLUMN public.product_types.category_id IS
  'Owning category. Deleting a category deletes its product types (CASCADE).';

ALTER TABLE public.product_types ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_product_types_set_updated_at ON public.product_types;
CREATE TRIGGER trg_product_types_set_updated_at
  BEFORE UPDATE ON public.product_types
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
