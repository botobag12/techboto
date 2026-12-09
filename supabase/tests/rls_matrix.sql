-- ============================================================================
-- TechBoto RLS matrix test — Phase 2
-- ============================================================================
-- Purpose:
--   Verify the RLS policies from migration 0009 (DATABASE_SCHEMA.md §4,
--   SECURITY.md §3) by impersonating anon, an ordinary user and an admin
--   with SET LOCAL role + JWT claims, and checking each case against its
--   expected outcome. Every case must report passed = true.
-- How to run:
--   Paste this whole file into the Supabase dashboard SQL editor and run
--   it. The final SELECT lists every case with expected / actual / passed.
-- Test data:
--   Fixed UUIDs and a "TEST RLS" naming prefix. The cleanup section at the
--   end deletes all test rows (the append-only admin_audit_log keeps its
--   rows by design — test activity is legitimate audit history).
-- Notes:
--   * The service-role path (bypasses RLS) is not testable from the SQL
--     editor — the editor runs as postgres, which also bypasses RLS.
--     Service-role reads were verified separately through the read-only
--     connector (all catalogue tables return their rows).
--   * A "deny" can come from the table grant (0013, e.g. anon has no
--     SELECT grant on price_records at all) or from the policy (e.g. an
--     authenticated non-admin sees 0 rows in admin_audit_log). Both are
--     recorded as deny; the actual column shows which mechanism fired.
--   * expected counts for catalogue reads are computed live (as postgres)
--     before switching roles, so the test stays correct as seed data grows.
-- ============================================================================

-- Results table (session-scoped; survives the DO blocks below).
CREATE TEMP TABLE IF NOT EXISTS test_results (
  test     text NOT NULL,
  expected text NOT NULL,
  actual   text NOT NULL,
  passed   boolean NOT NULL
);
DELETE FROM test_results;

-- ---------------------------------------------------------------------------
-- Setup: test identities and test catalogue rows
-- ---------------------------------------------------------------------------
-- Remove leftovers from a previous run first (idempotent).
DELETE FROM public.reported_data_issues
 WHERE reporter_email LIKE 'test-rls-%@techboto.invalid';
DELETE FROM public.compatibility_checks
 WHERE user_id IN ('11111111-1111-4111-8111-111111111111'::uuid,
                   '22222222-2222-4222-8222-222222222222'::uuid);
DELETE FROM public.products WHERE slug LIKE 'test-rls-%';
DELETE FROM public.brands WHERE slug = 'test-rls-brand';
DELETE FROM public.categories WHERE slug = 'test-rls-inactive-category';
-- A rule that has been active cannot be deleted
-- (prevent_rule_version_delete, migration 0005) — demote test rules to
-- draft first; the immutability trigger allows a status-only change
-- on an active version.
UPDATE public.compatibility_rules SET status = 'draft'
 WHERE feature_key LIKE 'test_rls_%';
DELETE FROM public.compatibility_rules WHERE feature_key LIKE 'test_rls_%';
-- The audit trigger logged this run's test-user actions with actor_id
-- = the test users, and actor_id's FK (no ON DELETE action) blocks
-- deleting those users. Remove the test run's own audit rows first.
-- This is a postgres-run test cleanup, not an app action (the app has
-- no delete policy on the audit log at all). NULL-actor rows written
-- by the postgres-run setup stay behind — they cannot be attributed
-- to the test users and do not block anything.
DELETE FROM public.admin_audit_log
 WHERE actor_id IN ('11111111-1111-4111-8111-111111111111'::uuid,
                    '22222222-2222-4222-8222-222222222222'::uuid);
DELETE FROM auth.users
 WHERE id IN ('11111111-1111-4111-8111-111111111111'::uuid,
              '22222222-2222-4222-8222-222222222222'::uuid);

-- Test identities. These are SQL-only test accounts: the encrypted
-- password is a dummy hash, they can never sign in, and they are deleted
-- by the cleanup section. The .invalid domain can never receive mail.
INSERT INTO auth.users
  (id, instance_id, aud, role, email, encrypted_password,
   email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
   created_at, updated_at)
VALUES
  ('11111111-1111-4111-8111-111111111111',
   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'test-rls-admin@techboto.invalid',
   '$2a$10$testrlsadminhashxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
   now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
  ('22222222-2222-4222-8222-222222222222',
   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'test-rls-user@techboto.invalid',
   '$2a$10$testrlsuserhashxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
   now(), '{}'::jsonb, '{}'::jsonb, now(), now());

INSERT INTO public.user_accounts (id, display_name, role)
VALUES
  ('11111111-1111-4111-8111-111111111111', 'TEST RLS Admin', 'admin'),
  ('22222222-2222-4222-8222-222222222222', 'TEST RLS User', 'user');

-- One inactive category, so the "anon sees only active categories" case
-- has something to hide.
INSERT INTO public.categories (name, slug, short_name, is_active, sort_order)
VALUES ('TEST RLS Inactive Category', 'test-rls-inactive-category',
        'TEST Inactive', false, 99);

INSERT INTO public.brands (name, slug, is_active)
VALUES ('TEST RLS Brand', 'test-rls-brand', true);

-- One draft and one published test product (mirrorless cameras).
INSERT INTO public.products
  (category_id, product_type_id, brand_id, name, model, slug, status,
   verification_status)
SELECT c.id, pt.id, b.id,
       'TEST RLS Draft Product', 'TEST-DRAFT-1', 'test-rls-draft-product',
       'draft', 'unverified'
  FROM public.categories c, public.product_types pt, public.brands b
 WHERE c.slug = 'photography'
   AND pt.slug = 'mirrorless-camera'
   AND b.slug = 'test-rls-brand';

INSERT INTO public.products
  (category_id, product_type_id, brand_id, name, model, slug, status,
   verification_status)
SELECT c.id, pt.id, b.id,
       'TEST RLS Published Product', 'TEST-PUB-1', 'test-rls-published-product',
       'published', 'unverified'
  FROM public.categories c, public.product_types pt, public.brands b
 WHERE c.slug = 'photography'
   AND pt.slug = 'mirrorless-camera'
   AND b.slug = 'test-rls-brand';

-- One spec row on each test product (sensor_size, enum).
INSERT INTO public.product_specifications
  (product_id, spec_definition_id, value_text)
SELECT p.id, d.id, 'Full-frame'
  FROM public.products p, public.specification_definitions d
 WHERE p.slug = 'test-rls-published-product'
   AND d.key = 'sensor_size'
   AND d.product_type_id = p.product_type_id;

INSERT INTO public.product_specifications
  (product_id, spec_definition_id, value_text)
SELECT p.id, d.id, 'APS-C'
  FROM public.products p, public.specification_definitions d
 WHERE p.slug = 'test-rls-draft-product'
   AND d.key = 'sensor_size'
   AND d.product_type_id = p.product_type_id;

-- One source row on each test product.
INSERT INTO public.product_sources
  (product_id, source_type, title, url)
SELECT id, 'manufacturer_website', 'TEST RLS source (published)',
       'https://example.invalid/test-rls-published'
  FROM public.products WHERE slug = 'test-rls-published-product';

INSERT INTO public.product_sources
  (product_id, source_type, title, url)
SELECT id, 'manufacturer_website', 'TEST RLS source (draft)',
       'https://example.invalid/test-rls-draft'
  FROM public.products WHERE slug = 'test-rls-draft-product';

-- One active rule and one draft rule (mirrorless, lens_mount).
INSERT INTO public.compatibility_rules
  (category_id, product_type_id, feature_key, feature_label, rule_type,
   expected_value, is_mandatory, status, valid_from)
SELECT c.id, pt.id, 'test_rls_lens_mount', 'TEST RLS lens mount',
       'exact_match', '"Sony E"'::jsonb, true, 'active', now()
  FROM public.categories c, public.product_types pt
 WHERE c.slug = 'photography' AND pt.slug = 'mirrorless-camera';

INSERT INTO public.compatibility_rules
  (category_id, product_type_id, feature_key, feature_label, rule_type,
   expected_value, is_mandatory, status)
SELECT c.id, pt.id, 'test_rls_lens_mount_draft', 'TEST RLS draft rule',
       'exact_match', '"Sony E"'::jsonb, false, 'draft'
  FROM public.categories c, public.product_types pt
 WHERE c.slug = 'photography' AND pt.slug = 'mirrorless-camera';

-- Seed one verification-history row (fires the 0008 trigger) so the
-- admin/user history reads have something to see / not see.
UPDATE public.products SET verification_status = 'pending'
 WHERE slug = 'test-rls-published-product';

-- Compatibility check rows owned by each test user (inserted as postgres;
-- authenticated users have no INSERT policy on this table by design).
INSERT INTO public.compatibility_checks
  (user_id, product_id, device_snapshot, product_snapshot, rules_snapshot,
   rules_version_hash, overall_status, feature_results)
SELECT '22222222-2222-4222-8222-222222222222'::uuid, p.id,
       '{}'::jsonb, '{}'::jsonb, '{}'::jsonb, 'test', 'compatible', '{}'::jsonb
  FROM public.products p WHERE p.slug = 'test-rls-published-product';

INSERT INTO public.compatibility_checks
  (user_id, product_id, device_snapshot, product_snapshot, rules_snapshot,
   rules_version_hash, overall_status, feature_results)
SELECT '11111111-1111-4111-8111-111111111111'::uuid, p.id,
       '{}'::jsonb, '{}'::jsonb, '{}'::jsonb, 'test', 'compatible', '{}'::jsonb
  FROM public.products p WHERE p.slug = 'test-rls-published-product';

-- Saved comparisons: one public and one private owned by the test user,
-- one private owned by the test admin (inserted as postgres).
-- public_id has no default (generated server-side in production), so the
-- test supplies its own values.
INSERT INTO public.saved_comparisons (public_id, user_id, title, is_public)
VALUES ('test-rls-public-comparison',
        '22222222-2222-4222-8222-222222222222'::uuid,
        'TEST RLS public comparison', true),
       ('test-rls-private-comparison-user',
        '22222222-2222-4222-8222-222222222222'::uuid,
        'TEST RLS private comparison (user)', false),
       ('test-rls-private-comparison-admin',
        '11111111-1111-4111-8111-111111111111'::uuid,
        'TEST RLS private comparison (admin)', false);

-- A device profile owned by the test admin (inserted as postgres, so the
-- user cross-read tests have a foreign-owned row to try to reach).
-- category_id is NOT NULL with no default, so it comes from the seed
-- photography category.
INSERT INTO public.device_profiles (user_id, category_id, name)
SELECT '11111111-1111-4111-8111-111111111111'::uuid, c.id,
       'TEST RLS Admin Device'
  FROM public.categories c WHERE c.slug = 'photography';

-- ---------------------------------------------------------------------------
-- Test cases (one DO block; roles are switched with SET LOCAL and reset to
-- postgres before each result is recorded).
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  v_n int;
  v_expected int;
  v_actual text;
  v_pub_product_id uuid;
  v_user_public_comp_id uuid;
  v_user_private_comp_id uuid;
  v_admin_private_comp_id uuid;
  v_admin_device_id uuid;
  v_photography_category_id uuid;
  v_anon_jwt text := '{"role":"anon","aud":"anon"}';
  v_user_jwt text := '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated","aud":"authenticated"}';
  v_admin_jwt text := '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aud":"authenticated"}';
BEGIN
  SELECT id INTO v_pub_product_id FROM public.products WHERE slug = 'test-rls-published-product';
  SELECT id INTO v_user_public_comp_id FROM public.saved_comparisons WHERE title = 'TEST RLS public comparison';
  SELECT id INTO v_user_private_comp_id FROM public.saved_comparisons WHERE title = 'TEST RLS private comparison (user)';
  SELECT id INTO v_admin_private_comp_id FROM public.saved_comparisons WHERE title = 'TEST RLS private comparison (admin)';
  SELECT id INTO v_admin_device_id FROM public.device_profiles WHERE name = 'TEST RLS Admin Device';
  SELECT id INTO v_photography_category_id FROM public.categories WHERE slug = 'photography';

  -- ============================ ANON ============================
  -- A1: anon reads active categories only (the inactive test category
  -- must stay hidden).
  SELECT count(*) INTO v_expected FROM public.categories WHERE is_active = true;
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.categories;
    v_actual := CASE WHEN v_n = v_expected THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected ' || v_expected || ')' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A1 anon: SELECT categories (active only)', 'allow', v_actual, v_actual = 'allow');

  -- A2: anon reads active product types in active categories.
  SELECT count(*) INTO v_expected
    FROM public.product_types pt
   WHERE pt.is_active = true
     AND EXISTS (SELECT 1 FROM public.categories c WHERE c.id = pt.category_id AND c.is_active = true);
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.product_types;
    v_actual := CASE WHEN v_n = v_expected THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected ' || v_expected || ')' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A2 anon: SELECT product_types (active only)', 'allow', v_actual, v_actual = 'allow');

  -- A3: anon reads active brands.
  SELECT count(*) INTO v_expected FROM public.brands WHERE is_active = true;
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.brands;
    v_actual := CASE WHEN v_n = v_expected THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected ' || v_expected || ')' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A3 anon: SELECT brands (active only)', 'allow', v_actual, v_actual = 'allow');

  -- A4: anon reads published products only.
  SELECT count(*) INTO v_expected FROM public.products WHERE status = 'published';
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.products;
    v_actual := CASE WHEN v_n = v_expected THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected ' || v_expected || ')' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A4 anon: SELECT products (published only)', 'allow', v_actual, v_actual = 'allow');

  -- A5: anon finds no draft products even when asking for them.
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.products WHERE status = 'draft';
    v_actual := CASE WHEN v_n = 0 THEN 'deny' ELSE 'allow (' || v_n || ' rows)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A5 anon: SELECT draft products (must be hidden)', 'deny', v_actual, v_actual = 'deny');

  -- A6: anon reads all specification definitions (public read, no filter).
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.specification_definitions;
    v_actual := CASE WHEN v_n > 0 THEN 'allow' ELSE 'deny (0 rows)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A6 anon: SELECT specification_definitions', 'allow', v_actual, v_actual = 'allow');

  -- A7: anon reads specs of published products only (1 row: the published
  -- product's sensor_size; the draft product's must stay hidden).
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.product_specifications;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 1)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A7 anon: SELECT product_specifications (published only)', 'allow', v_actual, v_actual = 'allow');

  -- A8: anon reads sources of published products only.
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.product_sources;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 1)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A8 anon: SELECT product_sources (published only)', 'allow', v_actual, v_actual = 'allow');

  -- A9: anon reads active compatibility rules only (the draft rule hidden).
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.compatibility_rules;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 1)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A9 anon: SELECT compatibility_rules (active only)', 'allow', v_actual, v_actual = 'allow');

  -- A10: anon cannot read price_records (no grant at all).
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.price_records;
    v_actual := 'allow (' || v_n || ' rows)';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A10 anon: SELECT price_records (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- A11: anon cannot read compatibility_checks (no public SELECT policy).
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.compatibility_checks;
    v_actual := 'allow (' || v_n || ' rows)';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A11 anon: SELECT compatibility_checks (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- A12: anon cannot read user_accounts.
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.user_accounts;
    v_actual := 'allow (' || v_n || ' rows)';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A12 anon: SELECT user_accounts (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- A13: anon cannot read the audit log.
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.admin_audit_log;
    v_actual := 'allow (' || v_n || ' rows)';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A13 anon: SELECT admin_audit_log (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- A14: anon cannot read verification history.
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.product_verification_history;
    v_actual := 'allow (' || v_n || ' rows)';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A14 anon: SELECT product_verification_history (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- A15: anon cannot read reported issues (INSERT-only for the public).
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.reported_data_issues;
    v_actual := 'allow (' || v_n || ' rows)';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A15 anon: SELECT reported_data_issues (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- A16: anon reads public saved comparisons only (1 of 3).
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.saved_comparisons;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 1)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A16 anon: SELECT saved_comparisons (public only)', 'allow', v_actual, v_actual = 'allow');

  -- A17: anon may submit a reported issue (public INSERT).
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    INSERT INTO public.reported_data_issues
      (product_id, reporter_email, issue_type, description)
    VALUES (v_pub_product_id, 'test-rls-anon@techboto.invalid',
            'other', 'RLS matrix test: anon insert');
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A17 anon: INSERT reported_data_issues', 'allow', v_actual, v_actual = 'allow');

  -- A18: anon may not write to the catalogue.
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    INSERT INTO public.categories (name, slug, short_name)
    VALUES ('TEST RLS anon category', 'test-rls-anon-category', 'TEST');
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A18 anon: INSERT categories (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- A19: anon cannot read device profiles.
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.device_profiles;
    v_actual := 'allow (' || v_n || ' rows)';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('A19 anon: SELECT device_profiles (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- ============================ AUTHENTICATED USER ============================
  -- U1: ordinary user reads active categories.
  SELECT count(*) INTO v_expected FROM public.categories WHERE is_active = true;
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.categories;
    v_actual := CASE WHEN v_n = v_expected THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected ' || v_expected || ')' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U1 user: SELECT categories', 'allow', v_actual, v_actual = 'allow');

  -- U2: ordinary user reads published products only.
  SELECT count(*) INTO v_expected FROM public.products WHERE status = 'published';
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.products;
    v_actual := CASE WHEN v_n = v_expected THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected ' || v_expected || ')' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U2 user: SELECT products (published only)', 'allow', v_actual, v_actual = 'allow');

  -- U3: ordinary user reads only their own user_accounts row.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.user_accounts;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 1)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U3 user: SELECT user_accounts (own row only)', 'allow', v_actual, v_actual = 'allow');

  -- U4: ordinary user may update their own display name.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    UPDATE public.user_accounts SET display_name = 'TEST RLS User (renamed)'
     WHERE id = '22222222-2222-4222-8222-222222222222'::uuid;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U4 user: UPDATE own display_name', 'allow', v_actual, v_actual = 'allow');

  -- U5: ordinary user may NOT update the admin's account row.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    UPDATE public.user_accounts SET display_name = 'TEST RLS pwned'
     WHERE id = '11111111-1111-4111-8111-111111111111'::uuid;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    v_actual := CASE WHEN v_n = 0 THEN 'deny' ELSE 'allow (' || v_n || ' rows)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U5 user: UPDATE admin account (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- U6: ordinary user creates their own device profile.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    INSERT INTO public.device_profiles (user_id, category_id, name)
    VALUES ('22222222-2222-4222-8222-222222222222'::uuid,
            v_photography_category_id, 'TEST RLS User Device');
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U6 user: INSERT own device_profile', 'allow', v_actual, v_actual = 'allow');

  -- U7: ordinary user reads only their own device profile.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.device_profiles;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 1)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U7 user: SELECT device_profiles (own only)', 'allow', v_actual, v_actual = 'allow');

  -- U8: ordinary user may NOT update the admin's device profile.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    UPDATE public.device_profiles SET name = 'TEST RLS pwned device'
     WHERE id = v_admin_device_id;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    v_actual := CASE WHEN v_n = 0 THEN 'deny' ELSE 'allow (' || v_n || ' rows)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U8 user: UPDATE admin device_profile (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- U9: ordinary user may NOT delete the admin's device profile.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    DELETE FROM public.device_profiles WHERE id = v_admin_device_id;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    v_actual := CASE WHEN v_n = 0 THEN 'deny' ELSE 'allow (' || v_n || ' rows)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U9 user: DELETE admin device_profile (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- U10: ordinary user reads only their own compatibility check.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.compatibility_checks;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 1)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U10 user: SELECT compatibility_checks (own only)', 'allow', v_actual, v_actual = 'allow');

  -- U11: ordinary user may NOT insert a compatibility check directly
  -- (inserts go through the Route Handler with the service role).
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    INSERT INTO public.compatibility_checks
      (user_id, product_id, device_snapshot, product_snapshot, rules_snapshot,
       rules_version_hash, overall_status, feature_results)
    VALUES ('22222222-2222-4222-8222-222222222222'::uuid, v_pub_product_id,
            '{}'::jsonb, '{}'::jsonb, '{}'::jsonb, 'test', 'compatible', '{}'::jsonb);
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U11 user: INSERT compatibility_checks (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- U12: ordinary user cannot read price_records.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.price_records;
    v_actual := 'allow (' || v_n || ' rows)';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U12 user: SELECT price_records (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- U13: ordinary user cannot read the audit log (policy, not grant:
  -- authenticated has a SELECT grant, the policy requires admin).
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.admin_audit_log;
    v_actual := CASE WHEN v_n = 0 THEN 'deny' ELSE 'allow (' || v_n || ' rows)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U13 user: SELECT admin_audit_log (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- U14: ordinary user cannot read verification history.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.product_verification_history;
    v_actual := CASE WHEN v_n = 0 THEN 'deny' ELSE 'allow (' || v_n || ' rows)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U14 user: SELECT product_verification_history (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- U15: ordinary user cannot read reported issues.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.reported_data_issues;
    v_actual := CASE WHEN v_n = 0 THEN 'deny' ELSE 'allow (' || v_n || ' rows)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U15 user: SELECT reported_data_issues (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- U16: ordinary user may submit a reported issue.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    INSERT INTO public.reported_data_issues
      (product_id, reporter_user_id, reporter_email, issue_type, description)
    VALUES (v_pub_product_id, '22222222-2222-4222-8222-222222222222'::uuid,
            'test-rls-user@techboto.invalid', 'other',
            'RLS matrix test: user insert');
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U16 user: INSERT reported_data_issues', 'allow', v_actual, v_actual = 'allow');

  -- U17: ordinary user creates their own saved comparison.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    INSERT INTO public.saved_comparisons (public_id, user_id, title, is_public)
    VALUES ('test-rls-user-comparison-new',
            '22222222-2222-4222-8222-222222222222'::uuid,
            'TEST RLS user comparison (new)', false);
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U17 user: INSERT own saved_comparison', 'allow', v_actual, v_actual = 'allow');

  -- U18: ordinary user reads their own comparisons (3: public, private,
  -- new) but not the admin's private one.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.saved_comparisons;
    v_actual := CASE WHEN v_n = 3 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 3)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U18 user: SELECT saved_comparisons (own + public only)', 'allow', v_actual, v_actual = 'allow');

  -- U19: ordinary user adds an item to their own comparison.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    INSERT INTO public.saved_comparison_items (comparison_id, product_id, position)
    VALUES (v_user_public_comp_id, v_pub_product_id, 1);
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U19 user: INSERT item into own comparison', 'allow', v_actual, v_actual = 'allow');

  -- U20: ordinary user may NOT add an item to the admin's comparison.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    INSERT INTO public.saved_comparison_items (comparison_id, product_id, position)
    VALUES (v_admin_private_comp_id, v_pub_product_id, 1);
    v_actual := 'allow';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U20 user: INSERT item into admin comparison (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- U21: anon reads the items of a public comparison (the one the user
  -- just added in U19).
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', v_anon_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.saved_comparison_items
     WHERE comparison_id = v_user_public_comp_id;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 1)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U21 anon: SELECT items of public comparison', 'allow', v_actual, v_actual = 'allow');

  -- U22: role escalation — the ordinary user may NOT make themselves
  -- an admin. (Run last in the user section: if the policy ever failed,
  -- the user's role would change for later cases.)
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_user_jwt, true);
  BEGIN
    UPDATE public.user_accounts SET role = 'admin'
     WHERE id = '22222222-2222-4222-8222-222222222222'::uuid;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    v_actual := CASE WHEN v_n = 0 THEN 'deny' ELSE 'allow (' || v_n || ' rows)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('U22 user: UPDATE own role to admin (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- ============================ AUTHENTICATED ADMIN ============================
  -- D1: admin reads the audit log (rows exist from the setup writes).
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_admin_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.admin_audit_log;
    v_actual := CASE WHEN v_n > 0 THEN 'allow' ELSE 'deny (0 rows)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('D1 admin: SELECT admin_audit_log', 'allow', v_actual, v_actual = 'allow');

  -- D2: admin reads verification history (1 row: the published product's
  -- unverified -> pending change from setup).
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_admin_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.product_verification_history;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 1)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('D2 admin: SELECT product_verification_history', 'allow', v_actual, v_actual = 'allow');

  -- D3: admin reads reported issues (2: the anon insert and the user insert).
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_admin_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.reported_data_issues;
    v_actual := CASE WHEN v_n = 2 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 2)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('D3 admin: SELECT reported_data_issues', 'allow', v_actual, v_actual = 'allow');

  -- D4: admin may triage a reported issue.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_admin_jwt, true);
  BEGIN
    UPDATE public.reported_data_issues SET status = 'investigating'
     WHERE reporter_email = 'test-rls-anon@techboto.invalid';
    GET DIAGNOSTICS v_n = ROW_COUNT;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('D4 admin: UPDATE reported_data_issues', 'allow', v_actual, v_actual = 'allow');

  -- D5: admin reads only their own user_accounts row — there is NO
  -- blanket admin read on user_accounts by design (admin reads go
  -- through the service-role client in the app).
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_admin_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.user_accounts;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 1)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('D5 admin: SELECT user_accounts (own row only)', 'allow', v_actual, v_actual = 'allow');

  -- D6: admin cannot read price_records either (no policy, no grant —
  -- price data is service-role only).
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_admin_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.price_records;
    v_actual := 'allow (' || v_n || ' rows)';
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('D6 admin: SELECT price_records (must be denied)', 'deny', v_actual, v_actual LIKE 'deny%');

  -- D7: admin may update their own device profile.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_admin_jwt, true);
  BEGIN
    UPDATE public.device_profiles SET name = 'TEST RLS Admin Device (renamed)'
     WHERE id = v_admin_device_id;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('D7 admin: UPDATE own device_profile', 'allow', v_actual, v_actual = 'allow');

  -- D8: admin reads only their own device profile.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_admin_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.device_profiles;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 1)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('D8 admin: SELECT device_profiles (own only)', 'allow', v_actual, v_actual = 'allow');

  -- D9: admin reads only their own compatibility check.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_admin_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.compatibility_checks;
    v_actual := CASE WHEN v_n = 1 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 1)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('D9 admin: SELECT compatibility_checks (own only)', 'allow', v_actual, v_actual = 'allow');

  -- D10: admin reads their own private comparison plus the user's public
  -- one (2), but not the user's private one.
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', v_admin_jwt, true);
  BEGIN
    SELECT count(*) INTO v_n FROM public.saved_comparisons;
    v_actual := CASE WHEN v_n = 2 THEN 'allow' ELSE 'deny (' || v_n || ' rows, expected 2)' END;
  EXCEPTION WHEN OTHERS THEN v_actual := 'deny (' || SQLERRM || ')';
  END;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO test_results VALUES ('D10 admin: SELECT saved_comparisons (own + public only)', 'allow', v_actual, v_actual = 'allow');
END $$;

-- ---------------------------------------------------------------------------
-- Cleanup: delete every test row (the audit log keeps its rows by design).
-- ---------------------------------------------------------------------------
DELETE FROM public.reported_data_issues
 WHERE reporter_email LIKE 'test-rls-%@techboto.invalid';
DELETE FROM public.compatibility_checks
 WHERE user_id IN ('11111111-1111-4111-8111-111111111111'::uuid,
                   '22222222-2222-4222-8222-222222222222'::uuid);
DELETE FROM public.products WHERE slug LIKE 'test-rls-%';
DELETE FROM public.brands WHERE slug = 'test-rls-brand';
DELETE FROM public.categories WHERE slug = 'test-rls-inactive-category';
-- A rule that has been active cannot be deleted
-- (prevent_rule_version_delete, migration 0005) — demote test rules to
-- draft first; the immutability trigger allows a status-only change
-- on an active version.
UPDATE public.compatibility_rules SET status = 'draft'
 WHERE feature_key LIKE 'test_rls_%';
DELETE FROM public.compatibility_rules WHERE feature_key LIKE 'test_rls_%';
-- The audit trigger logged this run's test-user actions with actor_id
-- = the test users, and actor_id's FK (no ON DELETE action) blocks
-- deleting those users. Remove the test run's own audit rows first.
-- This is a postgres-run test cleanup, not an app action (the app has
-- no delete policy on the audit log at all). NULL-actor rows written
-- by the postgres-run setup stay behind — they cannot be attributed
-- to the test users and do not block anything.
DELETE FROM public.admin_audit_log
 WHERE actor_id IN ('11111111-1111-4111-8111-111111111111'::uuid,
                    '22222222-2222-4222-8222-222222222222'::uuid);
DELETE FROM auth.users
 WHERE id IN ('11111111-1111-4111-8111-111111111111'::uuid,
              '22222222-2222-4222-8222-222222222222'::uuid);

-- ---------------------------------------------------------------------------
-- Results
-- ---------------------------------------------------------------------------
SELECT test, expected, actual, passed FROM test_results ORDER BY test;
SELECT count(*) FILTER (WHERE passed) AS passed_cases,
       count(*) AS total_cases
  FROM test_results;
