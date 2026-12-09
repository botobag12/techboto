-- TechBoto migration 0015 — fix the list-element loop in
-- validate_product_specification()
--
-- Bug found by the triggers/validation test (2026-12-10): every list
-- value that reached the element-type check was rejected with
-- "missing FROM-clause entry for table v_elem". The loop variable was
-- declared jsonb, but FOR ... IN SELECT assigns a scalar variable the
-- query's single column value (the element itself), so v_elem.value
-- was not a record field. Declaring it record makes v_elem.value the
-- jsonb_array_elements "value" column, which is what the checks read.
-- The deny-expected list cases (V14, V17, V19) had been passing for
-- the wrong reason; the allow-expected cases (V13, V16) exposed it.
--
-- This replaces only the function body; the trigger itself
-- (trg_validate_product_specification, migration 0003) is unchanged.
-- DRAFT — applying it to any database needs the owner's approval.

CREATE OR REPLACE FUNCTION public.validate_product_specification()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  def RECORD;
  v_product_type_id uuid;
  v_elem record;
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

COMMENT ON FUNCTION public.validate_product_specification() IS
  'Validates a product_specifications row against its definition (DATABASE_SCHEMA.md §8): exactly one typed value column, enum membership, real calendar dates, list shape and element types, and definition ownership. Fixed in migration 0015: the list-element loop variable is a record, so v_elem.value reads the jsonb_array_elements column.';
