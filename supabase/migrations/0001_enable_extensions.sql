-- ============================================================================
-- TechBoto migration 0001 — enable extensions and shared helpers
-- ============================================================================
-- Purpose:
--   Enable the PostgreSQL extensions the schema relies on, and define the
--   shared trigger helper used by every table that carries updated_at.
-- Creates:
--   * Extension pgcrypto  (gen_random_uuid(), gen_random_bytes(), digest())
--   * Extension pg_trgm   (trigram similarity search on products.model)
--   * Function public.set_updated_at() — BEFORE UPDATE trigger helper that
--     stamps updated_at = now() on every row change.
-- Depends on:
--   Nothing. This is the first migration; every later migration assumes
--   these extensions and this helper exist.
-- Notes:
--   * gen_random_uuid() is in core PostgreSQL since v13, but pgcrypto is
--     still required for gen_random_bytes() (compatibility token) and
--     digest() (rules_version_hash).
--   * Extension creation is guarded with IF NOT EXISTS (per the migration
--     conventions); tables in later migrations are deliberately NOT
--     guarded — migrations are linear and applied once, in order.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ---------------------------------------------------------------------------
-- public.set_updated_at()
-- Generic BEFORE UPDATE trigger function: keeps updated_at current.
-- Attached to every table that carries an updated_at column (see each
-- table's migration). Tables without updated_at (e.g. compatibility_checks,
-- price_records, admin_audit_log) do not get this trigger.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.set_updated_at() IS
  'BEFORE UPDATE trigger helper: stamps updated_at = now() on every row change.';
