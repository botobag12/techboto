-- ============================================================================
-- TechBoto migration 0003 — products, specification_definitions,
-- product_specifications
-- ============================================================================
-- Purpose:
--   Create the central products table and the typed specification system:
--   definitions per product type, and one typed value row per
--   (product, definition).
-- Creates:
--   * Table public.products (composite FK to product_types, status /
--     verification / price-position CHECKs, search_vector maintained by
--     a trigger, type-immutability guard trigger)
--   * Table public.specification_definitions (data_type / enum / list
--     consistency CHECKs, UNIQUE (id, product_type_id) for the composite
--     FK from product_specifications)
--   * Table public.product_specifications (denormalised product_type_id,
--     composite FK enforcing spec ownership, validation trigger)
--   * Functions: refresh_products_search_vector(),
--     prevent_product_type_change(), set_product_spec_type(),
--     validate_product_specification()
--   * Indexes on products (category_id, status) and (brand_id, status).
-- Depends on:
--   * 0001 (set_updated_at() helper, pg_trgm for the model index in 0010)
--   * 0002 (categories, brands, product_types).
-- Notes:
--   * products.primary_media_id and product_specifications.source_id
--     reference tables created in 0004 (product_media, product_sources).
--     The columns are created here (nullable, no constraint yet) and the
--     foreign-key constraints are added in 0004.
--   * search_vector is a plain tsvector column maintained by a BEFORE
--     INSERT OR UPDATE trigger (not a generated column): a generated
--     column cannot reference the brands table, and the vector must
--     include the brand name (DATABASE_SCHEMA.md §6). A brand rename
--     does not refresh existing vectors; that is a maintenance task,
--     not a migration concern.
--   * The two BEFORE triggers on product_specifications fire in
--     alphabetical order: trg_product_specs_set_type (sets the
--     denormalised product_type_id from the product) runs before
--     trg_validate_product_specification (validates against the
--     definition). The validation function also re-checks ownership
--     itself, as defence in depth.
--   * RLS is enabled on all three tables here; policies are created
--     in 0009.
-- Source:
--   DATABASE_SCHEMA.md §2.4 (products), §2.5 (specification_definitions),
--   §2.6 (product_specifications), §6 (search), §8 (validation).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
CREATE TABLE public.products (
  id                 uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id        uuid        NOT NULL REFERENCES public.categories (id),
  product_type_id    uuid        NOT NULL,
  brand_id           uuid        NOT NULL REFERENCES public.brands (id),
  name               text        NOT NULL,
  model              text        NOT NULL,
  slug               text        NOT NULL UNIQUE,
  tagline            text,
  description        text,
  release_date       date,
  status             text        NOT NULL DEFAULT 'draft',
  verification_status text       NOT NULL DEFAULT 'unverified',
  verified_at        timestamptz,
  verified_by        uuid        REFERENCES auth.users (id),
  price_position     text,
  primary_media_id   uuid,
  search_vector      tsvector,
  created_by         uuid        REFERENCES auth.users (id),
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT products_status_check
    CHECK (status IN ('draft', 'published', 'archived')),
  CONSTRAINT products_verification_status_check
    CHECK (verification_status IN ('unverified', 'pending', 'verified', 'disputed')),
  CONSTRAINT products_price_position_check
    CHECK (price_position IS NULL
        OR price_position IN ('cheaper', 'similar', 'more_expensive', 'unavailable')),
  -- Category integrity (schema v2): the pair (product_type_id,
  -- category_id) must match a product type's (id, category_id), so a
  -- product's category can never disagree with its product type's
  -- category. Enforced declaratively on every write path.
  CONSTRAINT products_type_category_fk
    FOREIGN KEY (product_type_id, category_id)
    REFERENCES public.product_types (id, category_id)
);

COMMENT ON TABLE public.products IS
  'The central table. One row per product. All category-specific data lives in product_specifications; this table holds only common fields.';
COMMENT ON COLUMN public.products.product_type_id IS
  'Effectively immutable after creation (see the guard trigger below); re-typing a product would orphan its specification rows.';
COMMENT ON COLUMN public.products.primary_media_id IS
  'FK to product_media.id. Constraint added in 0004 once product_media exists.';
COMMENT ON COLUMN public.products.price_position IS
  'Relative price indicator only (cheaper / similar / more_expensive / unavailable). Never an exact price.';
COMMENT ON COLUMN public.products.search_vector IS
  'Full-text vector over name + model + brand name + description, maintained by trg_products_refresh_search_vector. GIN index in 0010.';
COMMENT ON COLUMN public.products.status IS
  'draft | published | archived. Only published rows are publicly readable.';
COMMENT ON COLUMN public.products.verification_status IS
  'unverified | pending | verified | disputed. Every change is recorded in product_verification_history (0008).';

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_products_category_status ON public.products (category_id, status);
CREATE INDEX idx_products_brand_status ON public.products (brand_id, status);

-- Guard: product_type_id must never change after creation.
CREATE OR REPLACE FUNCTION public.prevent_product_type_change()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.product_type_id IS DISTINCT FROM NEW.product_type_id THEN
    RAISE EXCEPTION
      'product_type_id is immutable after creation (product %); re-typing a product requires deleting and re-entering its specifications under the new type',
      OLD.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_products_guard_type ON public.products;
CREATE TRIGGER trg_products_guard_type
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.prevent_product_type_change();

-- Search vector: name + model + brand name + description.
CREATE OR REPLACE FUNCTION public.refresh_products_search_vector()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_brand_name text;
BEGIN
  SELECT name INTO v_brand_name
    FROM public.brands WHERE id = NEW.brand_id;
  NEW.search_vector := to_tsvector('english',
    coalesce(NEW.name, '') || ' ' ||
    coalesce(NEW.model, '') || ' ' ||
    coalesce(v_brand_name, '') || ' ' ||
    coalesce(NEW.description, ''));
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_products_refresh_search_vector ON public.products;
CREATE TRIGGER trg_products_refresh_search_vector
  BEFORE INSERT OR UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.refresh_products_search_vector();

DROP TRIGGER IF EXISTS trg_products_set_updated_at ON public.products;
CREATE TRIGGER trg_products_set_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- specification_definitions
-- ---------------------------------------------------------------------------
CREATE TABLE public.specification_definitions (
  id                      uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_type_id         uuid        NOT NULL REFERENCES public.product_types (id) ON DELETE CASCADE,
  key                     text        NOT NULL,
  label                   text        NOT NULL,
  area                    text        NOT NULL,
  data_type               text        NOT NULL,
  unit                    text,
  enum_values             jsonb,
  list_element_type       text,
  is_comparable           boolean     NOT NULL DEFAULT true,
  is_key_spec             boolean     NOT NULL DEFAULT false,
  higher_is_better        boolean,
  difference_threshold_pct numeric(5,2),
  display_order           integer     NOT NULL DEFAULT 0,
  help_text               text,
  created_at              timestamptz NOT NULL DEFAULT now(),
  updated_at              timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT specification_definitions_product_key_unique
    UNIQUE (product_type_id, key),
  -- Required as the target of the composite foreign key from
  -- product_specifications (spec_definition_id, product_type_id).
  CONSTRAINT specification_definitions_id_type_unique
    UNIQUE (id, product_type_id),
  CONSTRAINT specification_definitions_data_type_check
    CHECK (data_type IN ('text', 'number', 'boolean', 'enum', 'date', 'list')),
  CONSTRAINT specification_definitions_enum_check
    CHECK ((data_type = 'enum' AND enum_values IS NOT NULL)
        OR (data_type <> 'enum' AND enum_values IS NULL)),
  CONSTRAINT specification_definitions_list_check
    CHECK ((data_type = 'list' AND list_element_type IN ('text', 'number'))
        OR (data_type <> 'list' AND list_element_type IS NULL)),
  CONSTRAINT specification_definitions_enum_array_check
    CHECK (enum_values IS NULL OR jsonb_typeof(enum_values) = 'array')
);

COMMENT ON TABLE public.specification_definitions IS
  'Defines which specifications exist for a product type, their data type, unit and display rules. This is what makes category-specific specs possible without five separate schemas.';
COMMENT ON COLUMN public.specification_definitions.list_element_type IS
  'Schema v2. Required when data_type = list; text | number. Declares the type of every element of the list value.';
COMMENT ON COLUMN public.specification_definitions.is_comparable IS
  'False = shown on product page, excluded from difference calculations.';
COMMENT ON COLUMN public.specification_definitions.is_key_spec IS
  'True = shown on cards and in the biggest-differences shortlist.';
COMMENT ON COLUMN public.specification_definitions.higher_is_better IS
  'Null = no direction (e.g. sensor size is categorical). Used by the comparison engine to decide which product leads.';

ALTER TABLE public.specification_definitions ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_spec_definitions_set_updated_at ON public.specification_definitions;
CREATE TRIGGER trg_spec_definitions_set_updated_at
  BEFORE UPDATE ON public.specification_definitions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- product_specifications
-- ---------------------------------------------------------------------------
CREATE TABLE public.product_specifications (
  id                 uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id         uuid        NOT NULL REFERENCES public.products (id) ON DELETE CASCADE,
  product_type_id    uuid        NOT NULL REFERENCES public.product_types (id),
  spec_definition_id uuid        NOT NULL,
  value_text         text,
  value_number       numeric,
  value_boolean      boolean,
  value_json         jsonb,
  value_display      text,
  source_id          uuid,
  is_verified        boolean     NOT NULL DEFAULT false,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT product_specifications_product_definition_unique
    UNIQUE (product_id, spec_definition_id),
  -- Specification ownership (schema v2): a specification row can only
  -- reference a definition that belongs to the product's own product
  -- type. The denormalised product_type_id is maintained by
  -- trg_product_specs_set_type below; application code never writes it.
  CONSTRAINT product_specs_definition_fk
    FOREIGN KEY (spec_definition_id, product_type_id)
    REFERENCES public.specification_definitions (id, product_type_id)
);

COMMENT ON TABLE public.product_specifications IS
  'One row per (product, specification definition). Values are stored in typed columns — never as free text — so the comparison engine can compute margins and the compatibility engine can evaluate rules.';
COMMENT ON COLUMN public.product_specifications.product_type_id IS
  'Schema v2. Denormalised from products.product_type_id by trg_product_specs_set_type; exists so the composite foreign key to specification_definitions can enforce specification ownership. Never written by application code.';
COMMENT ON COLUMN public.product_specifications.source_id IS
  'FK to product_sources.id — the source this value came from. Constraint added in 0004 once product_sources exists.';
COMMENT ON COLUMN public.product_specifications.value_display IS
  'Optional display override, e.g. "24.2 MP" vs stored 24.2; used when the raw value needs formatting.';
COMMENT ON COLUMN public.product_specifications.value_json IS
  'For list values only (a JSON array; e.g. supported RAID modes).';

ALTER TABLE public.product_specifications ENABLE ROW LEVEL SECURITY;

-- Maintain the denormalised product_type_id from the product row.
CREATE OR REPLACE FUNCTION public.set_product_spec_type()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_product_type_id uuid;
BEGIN
  SELECT product_type_id INTO v_product_type_id
    FROM public.products WHERE id = NEW.product_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'unknown product %', NEW.product_id;
  END IF;
  NEW.product_type_id := v_product_type_id;
  RETURN NEW;
END;
$$;

-- Fires before trg_validate_product_specification (alphabetical order),
-- so NEW.product_type_id is already correct when validation runs.
DROP TRIGGER IF EXISTS trg_product_specs_set_type ON public.product_specifications;
CREATE TRIGGER trg_product_specs_set_type
  BEFORE INSERT OR UPDATE ON public.product_specifications
  FOR EACH ROW EXECUTE FUNCTION public.set_product_spec_type();

-- Value validation (schema v2). A CHECK constraint cannot see the
-- definition row, so the typed-value rules are enforced by this trigger
-- — the last line of defence behind the matching server-side Zod
-- contract (DATABASE_SCHEMA.md §8). Both layers are tested against the
-- same fixture set.
CREATE OR REPLACE FUNCTION public.validate_product_specification()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  def RECORD;
  v_product_type_id uuid;
  v_elem jsonb;
BEGIN
  SELECT * INTO def
    FROM public.specification_definitions
   WHERE id = NEW.spec_definition_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'unknown specification definition %', NEW.spec_definition_id;
  END IF;

  -- Defence in depth: the row's product_type_id must match the product's.
  -- (The composite foreign key enforces ownership as well; this check
  -- produces a readable error before the FK fires.)
  SELECT product_type_id INTO v_product_type_id
    FROM public.products WHERE id = NEW.product_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'unknown product %', NEW.product_id;
  END IF;
  IF NEW.product_type_id IS DISTINCT FROM v_product_type_id THEN
    RAISE EXCEPTION 'specification % belongs to product type %, not to product %',
      def.key, NEW.product_type_id, NEW.product_id;
  END IF;

  -- 1. Exactly one value column populated, matching data_type.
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

  -- 2. Enum membership.
  IF def.data_type = 'enum' THEN
    IF def.enum_values IS NULL THEN
      RAISE EXCEPTION 'spec % has no allowed values defined', def.key;
    END IF;
    IF NOT (def.enum_values @> to_jsonb(NEW.value_text)) THEN
      RAISE EXCEPTION 'value % is not an allowed value for spec %',
        NEW.value_text, def.key;
    END IF;
  END IF;

  -- 3. Date shape: YYYY-MM-DD and a real calendar date.
  IF def.data_type = 'date' THEN
    IF NEW.value_text !~ '^\d{4}-\d{2}-\d{2}$' THEN
      RAISE EXCEPTION 'value % is not a valid YYYY-MM-DD date for spec %',
        NEW.value_text, def.key;
    END IF;
    BEGIN
      PERFORM NEW.value_text::date;
    EXCEPTION WHEN OTHERS THEN
      RAISE EXCEPTION 'value % is not a valid date for spec %',
        NEW.value_text, def.key;
    END;
  END IF;

  -- 4. List shape and element types. An empty array is allowed
  -- (it means "none of these").
  IF def.data_type = 'list' THEN
    IF jsonb_typeof(NEW.value_json) <> 'array' THEN
      RAISE EXCEPTION 'spec % requires a JSON array', def.key;
    END IF;
    FOR v_elem IN SELECT * FROM jsonb_array_elements(NEW.value_json) LOOP
      IF def.list_element_type = 'text'
         AND jsonb_typeof(v_elem.value) <> 'string' THEN
        RAISE EXCEPTION 'list element for spec % must be text', def.key;
      END IF;
      IF def.list_element_type = 'number'
         AND jsonb_typeof(v_elem.value) <> 'number' THEN
        RAISE EXCEPTION 'list element for spec % must be a number', def.key;
      END IF;
    END LOOP;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_product_specification ON public.product_specifications;
CREATE TRIGGER trg_validate_product_specification
  BEFORE INSERT OR UPDATE ON public.product_specifications
  FOR EACH ROW EXECUTE FUNCTION public.validate_product_specification();

DROP TRIGGER IF EXISTS trg_product_specs_set_updated_at ON public.product_specifications;
CREATE TRIGGER trg_product_specs_set_updated_at
  BEFORE UPDATE ON public.product_specifications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
