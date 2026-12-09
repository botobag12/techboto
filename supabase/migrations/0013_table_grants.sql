-- ============================================================================
-- TechBoto migration 0013 — table-level grants for PostgREST roles
-- ============================================================================
-- Purpose:
--   Grant the table-level privileges the PostgREST roles need. RLS
--   policies (0009) control which rows a role may see, but a role
--   cannot touch a table at all without a GRANT — without these grants
--   every REST read returns 403 "permission denied for table ...",
--   including reads made with the service-role key (which bypasses
--   RLS but not the privilege check). This was found on 2026-12-09
--   after 0001–0012 were applied: the error named the missing grant
--   explicitly ("Grant the required privileges to the current role
--   with: GRANT SELECT ON public.categories TO service_role;").
-- Creates:
--   * Table-level GRANTs on all 19 tables, per role.
-- Depends on:
--   * 0002–0008 (all tables).
--   * 0009 (RLS policies — the grants mirror what the policies allow;
--     a grant never widens access beyond its policy).
-- Notes:
--   * Grants mirror the 0009 policies exactly (least privilege):
--       - anon: SELECT on the ten public catalogue tables plus the
--         public saved-comparison tables; INSERT only on
--         reported_data_issues (public submit).
--       - authenticated: the anon catalogue reads, plus SELECT on the
--         owner/admin tables its policies cover, INSERT/UPDATE/DELETE
--         only where a FOR ALL or owner policy exists, and UPDATE on
--         user_accounts (with the no-escalation WITH CHECK).
--       - service_role: ALL on every table — admin writes go through
--         Route Handlers with the service-role client, which bypasses
--         RLS; triggers also write the audit tables as the invoking
--         role.
--       - price_records: service_role only. No grant to anon or
--         authenticated, matching its complete absence of policies.
--       - compatibility_checks: no anon grant — anonymous results are
--         returned only through get_compatibility_check() (0005).
--   * GRANT is idempotent, so re-running this migration is safe.
--   * No sequence grants are needed: every primary key defaults to
--     gen_random_uuid(), not a serial sequence.
--   * No REVOKE from PUBLIC is needed: tables created by the owner
--     carry no PUBLIC privileges by default.
-- Source:
--   DATABASE_SCHEMA.md §4 (RLS approach), SECURITY.md §3.
-- ============================================================================

-- USAGE on the schema (already present in a standard Supabase project;
-- stated explicitly so the migration is self-contained).
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Catalogue: public reads (mirrors the public read policies in 0009)
-- ---------------------------------------------------------------------------
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT SELECT ON public.product_types TO anon, authenticated;
GRANT SELECT ON public.brands TO anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT SELECT ON public.specification_definitions TO anon, authenticated;
GRANT SELECT ON public.product_specifications TO anon, authenticated;
GRANT SELECT ON public.product_sources TO anon, authenticated;
GRANT SELECT ON public.product_media TO anon, authenticated;
GRANT SELECT ON public.product_relationships TO anon, authenticated;
GRANT SELECT ON public.compatibility_rules TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- Owner-only tables
-- ---------------------------------------------------------------------------
-- Owners read their own checks; inserts/deletes go through the
-- service-role Route Handler, so authenticated gets SELECT only.
GRANT SELECT ON public.compatibility_checks TO authenticated;

-- FOR ALL owner policy: the owner may read, insert, update and delete
-- their own devices.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.device_profiles TO authenticated;

-- Owner read + owner update (WITH CHECK forbids role escalation).
-- No INSERT grant: account rows are created server-side on signup.
GRANT SELECT, UPDATE ON public.user_accounts TO authenticated;

-- Owner FOR ALL + public read of public comparisons.
GRANT SELECT ON public.saved_comparisons TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_comparisons TO authenticated;
GRANT SELECT ON public.saved_comparison_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_comparison_items TO authenticated;

-- ---------------------------------------------------------------------------
-- Reported issues: public may submit; admins read and resolve
-- ---------------------------------------------------------------------------
GRANT INSERT ON public.reported_data_issues TO anon;
GRANT INSERT, SELECT, UPDATE ON public.reported_data_issues TO authenticated;

-- ---------------------------------------------------------------------------
-- Audit tables: admin-only reads (policies in 0009); writes via
-- triggers and the service-role client only
-- ---------------------------------------------------------------------------
GRANT SELECT ON public.product_verification_history TO authenticated;
GRANT SELECT ON public.admin_audit_log TO authenticated;

-- ---------------------------------------------------------------------------
-- Service role: full access to every table
-- Admin writes go through Route Handlers with the service-role client,
-- which bypasses RLS. The audit triggers also insert into the audit
-- tables as the invoking (service) role. price_records is service-role
-- only by design — it has no policies and no grant above.
-- ---------------------------------------------------------------------------
GRANT ALL ON public.categories TO service_role;
GRANT ALL ON public.product_types TO service_role;
GRANT ALL ON public.brands TO service_role;
GRANT ALL ON public.products TO service_role;
GRANT ALL ON public.specification_definitions TO service_role;
GRANT ALL ON public.product_specifications TO service_role;
GRANT ALL ON public.product_sources TO service_role;
GRANT ALL ON public.product_media TO service_role;
GRANT ALL ON public.product_relationships TO service_role;
GRANT ALL ON public.compatibility_rules TO service_role;
GRANT ALL ON public.compatibility_checks TO service_role;
GRANT ALL ON public.device_profiles TO service_role;
GRANT ALL ON public.user_accounts TO service_role;
GRANT ALL ON public.saved_comparisons TO service_role;
GRANT ALL ON public.saved_comparison_items TO service_role;
GRANT ALL ON public.price_records TO service_role;
GRANT ALL ON public.reported_data_issues TO service_role;
GRANT ALL ON public.product_verification_history TO service_role;
GRANT ALL ON public.admin_audit_log TO service_role;
