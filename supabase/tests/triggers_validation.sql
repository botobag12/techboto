-- ============================================================================
-- TechBoto trigger + spec-validation test — Phase 2
-- ============================================================================
-- Purpose:
--   Verify the three trigger families from migrations 0003 and 0008:
--     1. validate_product_specification() — the typed-spec rules from
--        DATABASE_SCHEMA.md §8 (same fixture set as tests/validation.test.js,
--        V1–V24, which tests the mirrored Zod contract; a fixture must
--        pass or fail identically in both layers).
--     2. audit_admin_change() — one admin_audit_log row per INSERT /
--        UPDATE / DELETE on the seven admin-managed tables, with actor
--        attribution from set_audit_context().
--     3. record_verification_change() — one product_verification_history
--        row per verification_status change, and none otherwise.
-- How to run:
--   Paste this whole file into the Supabase dashboard SQL editor and run
--   it. The final SELECT lists every case with expected / actual / passed.
-- Test data:
--   A "TEST TRIG" brand and product (mirrorless cameras) plus three
--   temporary spec definitions (text, date, list-of-numbers — the seed
--   data has no definition of those types). All deleted by the cleanup
--   section. The audit log keeps its rows by design.
-- Notes:
--   * set_audit_context() uses SET LOCAL, so the context call and the
--     write it attributes must share one transaction — the tests that
--     need attribution wrap both in an explicit BEGIN/COMMIT.
--   * The spec-validation fixtures delete their successful rows
--     immediately, because product_specifications has a UNIQUE
--     (product_id, spec_definition_id) constraint and several fixtures
--     share one definition.
-- ============================================================================

CREATE TEMP TABLE IF NOT EXISTS test_results (
  test     text NOT NULL,
  expected text NOT NULL,
  actual   text NOT NULL,
  passed   boolean NOT NULL
);
DELETE FROM test_results;

-- ---------------------------------------------------------------------------
-- Setup
-- ---------------------------------------------------------------------------
DELETE FROM public.products WHERE slug LIKE 'test-trig-%';
DELETE FROM public.brands WHERE slug = 'test-trig-brand';
DELETE FROM public.specification_definitions
 WHERE key LIKE 'test\_%' AND product_type_id =
       (SELECT id FROM public.product_types WHERE slug = 'mirrorless-camera');

INSERT INTO public.brands (name, slug, is_active)
VALUES ('TEST TRIG Brand', 'test-trig-brand', true);

-- Test admin identity, so the attribution tests (A3, H2) have a real
-- user_accounts row for the actor/reviewer foreign keys. SQL-only test
-- account (dummy password hash, .invalid domain); deleted in cleanup.
-- The audit trigger logged this run's test-admin actions with actor_id
-- = the test admin, and actor_id's FK (no ON DELETE action) blocks
-- deleting that user. Remove the test run's own audit rows first.
-- (Postgres-run test cleanup; the app has no delete policy on the
-- audit log at all. Verification-history rows need no handling:
-- they cascade away with their test products, deleted above.)
DELETE FROM public.admin_audit_log
 WHERE actor_id = '11111111-1111-4111-8111-111111111111'::uuid;
DELETE FROM auth.users WHERE id = '11111111-1111-4111-8111-111111111111'::uuid;
INSERT INTO auth.users
  (id, instance_id, aud, role, email, encrypted_password,
   email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
   created_at, updated_at)
VALUES ('11111111-1111-4111-8111-111111111111',
   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'test-trig-admin@techboto.invalid',
   '$2a$10$testtrigadminhashxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
   now(), '{}'::jsonb, '{}'::jsonb, now(), now());
INSERT INTO public.user_accounts (id, display_name, role)
VALUES ('11111111-1111-4111-8111-111111111111', 'TEST TRIG Admin', 'admin');

INSERT INTO public.products
  (category_id, product_type_id, brand_id, name, model, slug, status,
   verification_status)
SELECT c.id, pt.id, b.id,
       'TEST TRIG Product', 'TEST-TRIG-1', 'test-trig-product',
       'draft', 'unverified'
  FROM public.categories c, public.product_types pt, public.brands b
 WHERE c.slug = 'photography'
   AND pt.slug = 'mirrorless-camera'
   AND b.slug = 'test-trig-brand';

-- Temporary definitions for the data_types the seed does not cover.
INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, list_element_type)
SELECT id, 'test_text_note', 'TEST text note', 'Testing', 'text', NULL
  FROM public.product_types WHERE slug = 'mirrorless-camera';

INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, list_element_type)
SELECT id, 'test_date_note', 'TEST date note', 'Testing', 'date', NULL
  FROM public.product_types WHERE slug = 'mirrorless-camera';

INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, list_element_type)
SELECT id, 'test_number_list', 'TEST number list', 'Testing', 'list', 'number'
  FROM public.product_types WHERE slug = 'mirrorless-camera';

-- An enum definition with no allowed values (the trigger rejects
-- every value for it; V24). NULL is unrepresentable by design — the
-- specification_definitions_enum_check constraint forbids an enum
-- without its allowed values — so the fixture uses an empty array,
-- which the schema allows and the trigger rejects every value against.
INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, enum_values, list_element_type)
SELECT id, 'test_enum_no_values', 'TEST enum with no values', 'Testing',
       'enum', '[]'::jsonb, NULL
  FROM public.product_types WHERE slug = 'mirrorless-camera';

-- One source row, used as the verification evidence in H2.
INSERT INTO public.product_sources
  (product_id, source_type, title, url)
SELECT id, 'manufacturer_website', 'TEST TRIG source',
       'https://example.invalid/test-trig'
  FROM public.products WHERE slug = 'test-trig-product';

-- ---------------------------------------------------------------------------
-- Spec-validation fixtures (DATABASE_SCHEMA.md §8)
-- Each fixture inserts one spec row; successful rows are deleted at once.
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  v_product_id uuid;
  v_text_def uuid;
  v_number_def uuid;
  v_bool_def uuid;
  v_enum_def uuid;
  v_date_def uuid;
  v_list_text_def uuid;
  v_list_num_def uuid;
  v_enum_no_values_def uuid;
  v_nas_def uuid;
  v_spec_id uuid;
  v_actual text;
BEGIN
  SELECT id INTO v_product_id FROM public.products WHERE slug = 'test-trig-product';
  SELECT id INTO v_text_def FROM public.specification_definitions WHERE key = 'test_text_note';
  SELECT id INTO v_number_def FROM public.specification_definitions WHERE key = 'sensor_resolution_mp';
  SELECT id INTO v_bool_def FROM public.specification_definitions WHERE key = 'has_ibis';
  SELECT id INTO v_enum_def FROM public.specification_definitions WHERE key = 'sensor_size';
  SELECT id INTO v_date_def FROM public.specification_definitions WHERE key = 'test_date_note';
  SELECT id INTO v_list_text_def FROM public.specification_definitions WHERE key = 'memory_card_slots';
  SELECT id INTO v_list_num_def FROM public.specification_definitions WHERE key = 'test_number_list';
  SELECT id INTO v_enum_no_values_def FROM public.specification_definitions WHERE key = 'test_enum_no_values';
  SELECT id INTO v_nas_def FROM public.specification_definitions WHERE key = 'supported_drive_types';

  -- V1: text definition, value_text only -> allow.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_text)
    VALUES (v_product_id, v_text_def, 'TEST note') RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V1 text: value_text only', 'allow', v_actual, v_actual = 'allow');

  -- V2: text definition, value_number instead -> deny.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_number)
    VALUES (v_product_id, v_text_def, 42) RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V2 text: value_number instead (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V3: number definition, value_number -> allow.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_number)
    VALUES (v_product_id, v_number_def, 24.2) RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V3 number: value_number', 'allow', v_actual, v_actual = 'allow');

  -- V4: number definition, value_text instead -> deny.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_text)
    VALUES (v_product_id, v_number_def, '24.2') RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V4 number: value_text instead (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V5: boolean definition, value_boolean -> allow.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_boolean)
    VALUES (v_product_id, v_bool_def, true) RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V5 boolean: value_boolean', 'allow', v_actual, v_actual = 'allow');

  -- V6: boolean definition, value_text instead -> deny.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_text)
    VALUES (v_product_id, v_bool_def, 'yes') RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V6 boolean: value_text instead (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V7: enum definition, allowed value -> allow.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_text)
    VALUES (v_product_id, v_enum_def, 'Full-frame') RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V7 enum: allowed value', 'allow', v_actual, v_actual = 'allow');

  -- V8: enum definition, value outside the allowed set -> deny.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_text)
    VALUES (v_product_id, v_enum_def, 'Banana') RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V8 enum: value outside allowed set (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V9: enum definition, value_number instead -> deny.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_number)
    VALUES (v_product_id, v_enum_def, 1) RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V9 enum: value_number instead (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V10: date definition, valid YYYY-MM-DD -> allow.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_text)
    VALUES (v_product_id, v_date_def, '2026-01-15') RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V10 date: valid YYYY-MM-DD', 'allow', v_actual, v_actual = 'allow');

  -- V11: date definition, wrong shape -> deny.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_text)
    VALUES (v_product_id, v_date_def, '15/01/2026') RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V11 date: wrong shape (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V12: date definition, impossible calendar date -> deny.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_text)
    VALUES (v_product_id, v_date_def, '2026-02-30') RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V12 date: impossible date 2026-02-30 (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V13: list(text) definition, array of text -> allow.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_json)
    VALUES (v_product_id, v_list_text_def, '["SD", "CFexpress"]'::jsonb) RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V13 list(text): array of text', 'allow', v_actual, v_actual = 'allow');

  -- V14: list(text) definition, one element a number -> deny.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_json)
    VALUES (v_product_id, v_list_text_def, '["SD", 42]'::jsonb) RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V14 list(text): number element (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V15: list(text) definition, not an array -> deny.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_json)
    VALUES (v_product_id, v_list_text_def, '"not-an-array"'::jsonb) RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V15 list(text): not an array (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V16: list(number) definition, array of numbers -> allow.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_json)
    VALUES (v_product_id, v_list_num_def, '[1, 2, 3]'::jsonb) RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V16 list(number): array of numbers', 'allow', v_actual, v_actual = 'allow');

  -- V17: list(number) definition, one element text -> deny.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_json)
    VALUES (v_product_id, v_list_num_def, '[1, "two"]'::jsonb) RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V17 list(number): text element (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V18: unknown spec definition id -> deny.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_text)
    VALUES (v_product_id, '00000000-0000-4000-8000-000000000000'::uuid, 'x') RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V18 unknown spec definition (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V19: a definition from another product type (NAS) on this camera
  -- product -> deny (composite-FK ownership).
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_json)
    VALUES (v_product_id, v_nas_def, '["HDD"]'::jsonb) RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V19 definition from another product type (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V20: text definition, two value columns populated -> deny.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_text, value_number)
    VALUES (v_product_id, v_text_def, 'TEST note', 42) RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V20 text: two value columns (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V21: number definition, no value at all -> deny.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id)
    VALUES (v_product_id, v_number_def) RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V21 number: no value (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V22: updating a valid spec row to an invalid value -> deny (the
  -- trigger fires on UPDATE too).
  INSERT INTO public.product_specifications (product_id, spec_definition_id, value_number)
  VALUES (v_product_id, v_number_def, 24.2) RETURNING id INTO v_spec_id;
  BEGIN
    UPDATE public.product_specifications SET value_text = 'not a number', value_number = NULL
     WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  DELETE FROM public.product_specifications WHERE id = v_spec_id;
  INSERT INTO test_results VALUES ('V22 UPDATE to invalid value (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- V23: updating a valid spec row to another valid value -> allow.
  INSERT INTO public.product_specifications (product_id, spec_definition_id, value_number)
  VALUES (v_product_id, v_number_def, 24.2) RETURNING id INTO v_spec_id;
  BEGIN
    UPDATE public.product_specifications SET value_number = 33.0
     WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  DELETE FROM public.product_specifications WHERE id = v_spec_id;
  INSERT INTO test_results VALUES ('V23 UPDATE to another valid value', 'allow', v_actual, v_actual = 'allow');

  -- V24: an enum definition with no allowed values rejects any value.
  BEGIN
    INSERT INTO public.product_specifications (product_id, spec_definition_id, value_text)
    VALUES (v_product_id, v_enum_no_values_def, 'Full-frame') RETURNING id INTO v_spec_id;
    DELETE FROM public.product_specifications WHERE id = v_spec_id;
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  INSERT INTO test_results VALUES ('V24 enum with no allowed values (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');
END $$;

-- ---------------------------------------------------------------------------
-- Verification-history trigger (migration 0008)
-- ---------------------------------------------------------------------------
-- H1: unverified -> pending writes one history row.
UPDATE public.products SET verification_status = 'pending'
 WHERE slug = 'test-trig-product';
INSERT INTO test_results
SELECT 'H1 verification change recorded (unverified -> pending)', 'allow',
       CASE WHEN count(*) = 1 THEN 'allow'
            ELSE 'deny (' || count(*) || ' rows, expected 1)' END,
       count(*) = 1
  FROM public.product_verification_history
 WHERE product_id = (SELECT id FROM public.products WHERE slug = 'test-trig-product')
   AND previous_status = 'unverified' AND new_status = 'pending';

-- H2: pending -> verified, with reviewer / note / source set through
-- set_audit_context() in the same transaction, records all three.
BEGIN;
SELECT public.set_audit_context(
  '11111111-1111-4111-8111-111111111111'::uuid, NULL, NULL,
  'TRIG matrix test verification',
  (SELECT id FROM public.product_sources WHERE title = 'TEST TRIG source'));
UPDATE public.products SET verification_status = 'verified'
 WHERE slug = 'test-trig-product';
COMMIT;
INSERT INTO test_results
SELECT 'H2 verification change records reviewer, note and source', 'allow',
       CASE WHEN count(*) = 1 THEN 'allow'
            ELSE 'deny (' || count(*) || ' rows, expected 1)' END,
       count(*) = 1
  FROM public.product_verification_history
 WHERE product_id = (SELECT id FROM public.products WHERE slug = 'test-trig-product')
   AND previous_status = 'pending' AND new_status = 'verified'
   AND reviewed_by = '11111111-1111-4111-8111-111111111111'::uuid
   AND notes = 'TRIG matrix test verification'
   AND source_id = (SELECT id FROM public.product_sources WHERE title = 'TEST TRIG source');

-- H3: setting verification_status to the value it already has writes
-- no history row (IS DISTINCT FROM).
UPDATE public.products SET verification_status = 'verified'
 WHERE slug = 'test-trig-product';
INSERT INTO test_results
SELECT 'H3 same-value verification update writes no row', 'allow',
       CASE WHEN count(*) = 2 THEN 'allow'
            ELSE 'deny (' || count(*) || ' rows, expected 2)' END,
       count(*) = 2
  FROM public.product_verification_history
 WHERE product_id = (SELECT id FROM public.products WHERE slug = 'test-trig-product');

-- H4: updating a non-verification column writes no history row.
UPDATE public.products SET tagline = 'TEST TRIG tagline'
 WHERE slug = 'test-trig-product';
INSERT INTO test_results
SELECT 'H4 non-verification update writes no row', 'allow',
       CASE WHEN count(*) = 2 THEN 'allow'
            ELSE 'deny (' || count(*) || ' rows, expected 2)' END,
       count(*) = 2
  FROM public.product_verification_history
 WHERE product_id = (SELECT id FROM public.products WHERE slug = 'test-trig-product');

-- ---------------------------------------------------------------------------
-- Audit trigger (migration 0008)
-- ---------------------------------------------------------------------------
-- A1: the brand INSERT from setup was logged.
INSERT INTO test_results
SELECT 'A1 brand INSERT logged', 'allow',
       CASE WHEN count(*) = 1 THEN 'allow'
            ELSE 'deny (' || count(*) || ' rows, expected 1)' END,
       count(*) = 1
  FROM public.admin_audit_log
 WHERE table_name = 'brands' AND action = 'insert'
   AND record_id = (SELECT id FROM public.brands WHERE slug = 'test-trig-brand');

-- A2: a brand UPDATE is logged with before/after values.
UPDATE public.brands SET description = 'TEST TRIG brand (updated)'
 WHERE slug = 'test-trig-brand';
INSERT INTO test_results
SELECT 'A2 brand UPDATE logged with before/after values', 'allow',
       CASE WHEN count(*) = 1 THEN 'allow'
            ELSE 'deny (' || count(*) || ' rows, expected 1)' END,
       count(*) = 1
  FROM public.admin_audit_log
 WHERE table_name = 'brands' AND action = 'update'
   AND record_id = (SELECT id FROM public.brands WHERE slug = 'test-trig-brand')
   AND previous_values IS NOT NULL AND new_values IS NOT NULL
   AND new_values ->> 'description' = 'TEST TRIG brand (updated)';

-- A3: an INSERT made with set_audit_context() attributes the actor.
BEGIN;
SELECT public.set_audit_context(
  '11111111-1111-4111-8111-111111111111'::uuid,
  '203.0.113.1'::inet, 'TRIG matrix test', NULL, NULL);
INSERT INTO public.products
  (category_id, product_type_id, brand_id, name, model, slug, status,
   verification_status)
SELECT c.id, pt.id, b.id,
       'TEST TRIG Product 2', 'TEST-TRIG-2', 'test-trig-product-2',
       'draft', 'unverified'
  FROM public.categories c, public.product_types pt, public.brands b
 WHERE c.slug = 'photography'
   AND pt.slug = 'mirrorless-camera'
   AND b.slug = 'test-trig-brand';
COMMIT;
INSERT INTO test_results
SELECT 'A3 INSERT with audit context attributes the actor', 'allow',
       CASE WHEN count(*) = 1 THEN 'allow'
            ELSE 'deny (' || count(*) || ' rows, expected 1)' END,
       count(*) = 1
  FROM public.admin_audit_log
 WHERE table_name = 'products' AND action = 'insert'
   AND record_id = (SELECT id FROM public.products WHERE slug = 'test-trig-product-2')
   AND actor_id = '11111111-1111-4111-8111-111111111111'::uuid
   AND ip_address = '203.0.113.1'::inet
   AND user_agent = 'TRIG matrix test';

-- A4: deleting a spec row is logged.
INSERT INTO public.product_specifications (product_id, spec_definition_id, value_number)
SELECT p.id, d.id, 24.2
  FROM public.products p, public.specification_definitions d
 WHERE p.slug = 'test-trig-product'
   AND d.key = 'sensor_resolution_mp'
   AND d.product_type_id = p.product_type_id;
DELETE FROM public.product_specifications
 WHERE product_id = (SELECT id FROM public.products WHERE slug = 'test-trig-product')
   AND spec_definition_id = (SELECT id FROM public.specification_definitions WHERE key = 'sensor_resolution_mp');
INSERT INTO test_results
SELECT 'A4 spec DELETE logged', 'allow',
       CASE WHEN count(*) >= 1 THEN 'allow'
            ELSE 'deny (0 rows, expected at least 1)' END,
       count(*) >= 1
  FROM public.admin_audit_log
 WHERE table_name = 'product_specifications' AND action = 'delete'
   AND new_values IS NULL
   AND previous_values ->> 'product_id' =
       (SELECT id::text FROM public.products WHERE slug = 'test-trig-product')
   AND previous_values ->> 'spec_definition_id' =
       (SELECT id::text FROM public.specification_definitions
         WHERE key = 'sensor_resolution_mp');

-- A5: deleting a product is logged. The check is "at least one" rather
-- than "exactly one", matching A4: the audit log is append-only by
-- design, so a re-run finds the previous run's product-2 delete as
-- well as this run's, and an exact count would fail on every re-run.
DELETE FROM public.products WHERE slug = 'test-trig-product-2';
INSERT INTO test_results
SELECT 'A5 product DELETE logged', 'allow',
       CASE WHEN count(*) >= 1 THEN 'allow'
            ELSE 'deny (0 rows, expected at least 1)' END,
       count(*) >= 1
  FROM public.admin_audit_log
 WHERE table_name = 'products' AND action = 'delete'
   AND new_values IS NULL
   AND previous_values ->> 'slug' = 'test-trig-product-2';

-- ---------------------------------------------------------------------------
-- Cleanup: delete every test row (the audit log keeps its rows by design).
-- ---------------------------------------------------------------------------
DELETE FROM public.products WHERE slug LIKE 'test-trig-%';
DELETE FROM public.brands WHERE slug = 'test-trig-brand';
DELETE FROM public.specification_definitions
 WHERE key LIKE 'test\_%' AND product_type_id =
       (SELECT id FROM public.product_types WHERE slug = 'mirrorless-camera');
-- The audit trigger logged this run's test-admin actions with actor_id
-- = the test admin, and actor_id's FK (no ON DELETE action) blocks
-- deleting that user. Remove the test run's own audit rows first.
-- (Postgres-run test cleanup; the app has no delete policy on the
-- audit log at all. Verification-history rows need no handling:
-- they cascade away with their test products, deleted above.)
DELETE FROM public.admin_audit_log
 WHERE actor_id = '11111111-1111-4111-8111-111111111111'::uuid;
DELETE FROM auth.users WHERE id = '11111111-1111-4111-8111-111111111111'::uuid;

-- ---------------------------------------------------------------------------
-- Results
-- The per-case table is LAST: the SQL editor displays only the final
-- statement's result, so the summary must come first or the failing
-- cases can never be identified (the 2026-12-10 run showed 31/33 with
-- the two failures invisible for exactly this reason).
-- ---------------------------------------------------------------------------
SELECT count(*) FILTER (WHERE passed) AS passed_cases,
       count(*) AS total_cases
  FROM test_results;
SELECT test, expected, actual, passed FROM test_results ORDER BY test;
