-- ============================================================================
-- TechBoto migration 0009 — Row Level Security policies
-- ============================================================================
-- Purpose:
--   Create every RLS policy (DATABASE_SCHEMA.md §4, SECURITY.md §3).
--   RLS was enabled on each table in its own migration (deny-by-default
--   from creation); this file adds the policies and the role helper
--   they rely on.
-- Creates:
--   * Function public.current_user_role() — SECURITY DEFINER helper
--     that reads the caller's role from user_accounts.
--   * Policies for all 19 tables (see the per-table notes below).
-- Depends on:
--   * 0002–0008 (all tables).
-- Notes — read before changing this file:
--   * Admin writes go through Route Handlers using the service-role
--     client, which bypasses RLS. There are therefore deliberately NO
--     admin write policies on the catalogue tables: an admin JWT in a
--     browser must not be able to write directly. Admin read policies
--     (audit log, verification history, reported issues) use
--     current_user_role() = 'admin' so an admin can read them with
--     their own JWT as well as via the service role.
--   * price_records has no policies at all: admin / service-role only.
--   * compatibility_checks has NO public SELECT policy and no
--     INSERT/UPDATE/DELETE policies. Anonymous results are returned
--     only through get_compatibility_check() (0005); owners read their
--     own rows; inserts happen via the Route Handler (service-role).
--   * user_accounts owner UPDATE carries a WITH CHECK that forbids
--     role escalation: the new role must equal the role already stored
--     for that user. Role changes happen only via the service-role
--     client.
--   * The public SELECT policy on saved_comparisons (is_public) means
--     any public comparison is listable by an anonymous query — that
--     is inherent to the documented design (a public comparison is
--     public); the share URL is the discovery mechanism, not a secret.
-- Source:
--   DATABASE_SCHEMA.md §4 (RLS approach), §2.x per-table RLS notes;
--   SECURITY.md §3.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Role helper (DATABASE_SCHEMA.md §4.4)
-- SECURITY DEFINER so it can read user_accounts regardless of the
-- caller's own policies; STABLE; locked search_path. Returns NULL for
-- anonymous callers (auth.uid() is NULL) and for users without a row.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public, pg_temp
AS $$
  SELECT role FROM public.user_accounts WHERE id = auth.uid();
$$;

COMMENT ON FUNCTION public.current_user_role() IS
  'Returns the calling user role from user_accounts (user | editor | admin), or NULL for anonymous callers. Used by RLS policies; SECURITY DEFINER so it reads past RLS.';

REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO anon, authenticated;

-- Safety net: RLS on every table (already enabled per-table in 0002–
-- 0008; enabling again is a no-op and makes the intent explicit).
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.specification_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_specifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compatibility_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compatibility_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_comparisons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_comparison_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reported_data_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_verification_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Catalogue: public reads of active / published content only
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS categories_public_read ON public.categories;
CREATE POLICY categories_public_read ON public.categories
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS product_types_public_read ON public.product_types;
CREATE POLICY product_types_public_read ON public.product_types
  FOR SELECT TO anon, authenticated
  USING (
    is_active = true
    AND EXISTS (
      SELECT 1 FROM public.categories c
       WHERE c.id = product_types.category_id AND c.is_active = true
    )
  );

DROP POLICY IF EXISTS brands_public_read ON public.brands;
CREATE POLICY brands_public_read ON public.brands
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS products_public_read ON public.products;
CREATE POLICY products_public_read ON public.products
  FOR SELECT TO anon, authenticated
  USING (status = 'published');

DROP POLICY IF EXISTS specification_definitions_public_read ON public.specification_definitions;
CREATE POLICY specification_definitions_public_read ON public.specification_definitions
  FOR SELECT TO anon, authenticated
  USING (true);

-- Specs are publicly readable only for published products. If the join
-- policy proves awkward in practice, the documented fallback is a
-- security-definer view public.product_specs_public with the same
-- filter (DATABASE_SCHEMA.md §4.6).
DROP POLICY IF EXISTS product_specifications_public_read ON public.product_specifications;
CREATE POLICY product_specifications_public_read ON public.product_specifications
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
       WHERE p.id = product_specifications.product_id AND p.status = 'published'
    )
  );

DROP POLICY IF EXISTS product_sources_public_read ON public.product_sources;
CREATE POLICY product_sources_public_read ON public.product_sources
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
       WHERE p.id = product_sources.product_id AND p.status = 'published'
    )
  );

DROP POLICY IF EXISTS product_media_public_read ON public.product_media;
CREATE POLICY product_media_public_read ON public.product_media
  FOR SELECT TO anon, authenticated
  USING (
    (product_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.products p
       WHERE p.id = product_media.product_id AND p.status = 'published'
    ))
    OR (brand_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.brands b
       WHERE b.id = product_media.brand_id AND b.is_active = true
    ))
    OR (category_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.categories c
       WHERE c.id = product_media.category_id AND c.is_active = true
    ))
  );

DROP POLICY IF EXISTS product_relationships_public_read ON public.product_relationships;
CREATE POLICY product_relationships_public_read ON public.product_relationships
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.products p1
       WHERE p1.id = product_relationships.product_id AND p1.status = 'published'
    )
    AND EXISTS (
      SELECT 1 FROM public.products p2
       WHERE p2.id = product_relationships.related_product_id AND p2.status = 'published'
    )
  );

DROP POLICY IF EXISTS compatibility_rules_public_read ON public.compatibility_rules;
CREATE POLICY compatibility_rules_public_read ON public.compatibility_rules
  FOR SELECT TO anon, authenticated
  USING (status = 'active');

-- ---------------------------------------------------------------------------
-- Owner-only tables
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS device_profiles_owner_all ON public.device_profiles;
CREATE POLICY device_profiles_owner_all ON public.device_profiles
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Owners read their own checks. No public SELECT policy exists on this
-- table by design (see the header notes and 0005).
DROP POLICY IF EXISTS compatibility_checks_owner_read ON public.compatibility_checks;
CREATE POLICY compatibility_checks_owner_read ON public.compatibility_checks
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS user_accounts_owner_read ON public.user_accounts;
CREATE POLICY user_accounts_owner_read ON public.user_accounts
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

-- The WITH CHECK forbids role escalation: the new role must equal the
-- role already stored for this user. Role changes happen only via the
-- service-role client.
DROP POLICY IF EXISTS user_accounts_owner_update ON public.user_accounts;
CREATE POLICY user_accounts_owner_update ON public.user_accounts
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT u.role FROM public.user_accounts u WHERE u.id = auth.uid())
  );

DROP POLICY IF EXISTS saved_comparisons_owner_all ON public.saved_comparisons;
CREATE POLICY saved_comparisons_owner_all ON public.saved_comparisons
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS saved_comparisons_public_read ON public.saved_comparisons;
CREATE POLICY saved_comparisons_public_read ON public.saved_comparisons
  FOR SELECT TO anon, authenticated
  USING (is_public = true);

DROP POLICY IF EXISTS saved_comparison_items_owner_all ON public.saved_comparison_items;
CREATE POLICY saved_comparison_items_owner_all ON public.saved_comparison_items
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.saved_comparisons c
       WHERE c.id = saved_comparison_items.comparison_id AND c.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.saved_comparisons c
       WHERE c.id = saved_comparison_items.comparison_id AND c.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS saved_comparison_items_public_read ON public.saved_comparison_items;
CREATE POLICY saved_comparison_items_public_read ON public.saved_comparison_items
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.saved_comparisons c
       WHERE c.id = saved_comparison_items.comparison_id AND c.is_public = true
    )
  );

-- ---------------------------------------------------------------------------
-- Reported issues: public may submit; admins read and resolve
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS reported_data_issues_public_insert ON public.reported_data_issues;
CREATE POLICY reported_data_issues_public_insert ON public.reported_data_issues
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS reported_data_issues_admin_read ON public.reported_data_issues;
CREATE POLICY reported_data_issues_admin_read ON public.reported_data_issues
  FOR SELECT TO authenticated
  USING (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS reported_data_issues_admin_update ON public.reported_data_issues;
CREATE POLICY reported_data_issues_admin_update ON public.reported_data_issues
  FOR UPDATE TO authenticated
  USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

-- ---------------------------------------------------------------------------
-- Audit tables: admin-only reads; no INSERT/UPDATE/DELETE policies
-- (inserts happen via triggers and the service-role client only)
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS product_verification_history_admin_read ON public.product_verification_history;
CREATE POLICY product_verification_history_admin_read ON public.product_verification_history
  FOR SELECT TO authenticated
  USING (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS admin_audit_log_admin_read ON public.admin_audit_log;
CREATE POLICY admin_audit_log_admin_read ON public.admin_audit_log
  FOR SELECT TO authenticated
  USING (public.current_user_role() = 'admin');

-- ---------------------------------------------------------------------------
-- Intentionally no policies:
--   * public.price_records — no public access; admin / service-role only.
--   * public.compatibility_checks — no INSERT/UPDATE/DELETE policies;
--     inserts via the Route Handler (service-role), deletes via a
--     dedicated ownership-checked endpoint (service-role).
-- ---------------------------------------------------------------------------
