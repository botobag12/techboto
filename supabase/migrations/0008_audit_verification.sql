-- ============================================================================
-- TechBoto migration 0008 — admin_audit_log, product_verification_history,
-- audit and verification triggers, session-context helper
-- ============================================================================
-- Purpose:
--   Create the two append-only audit tables and the triggers that fill
--   them, plus the helper Route Handlers use to attribute writes.
-- Creates:
--   * Table public.admin_audit_log (append-only, immutable)
--   * Table public.product_verification_history (append-only)
--   * Function public.audit_admin_change() + AFTER triggers on the
--     seven admin-managed tables
--   * Function public.record_verification_change() + AFTER UPDATE OF
--     verification_status trigger on products
--   * Function public.set_audit_context(...) — sets the app.* session
--     variables the triggers read.
-- Depends on:
--   * 0001 (set_updated_at() helper — not used here; neither new table
--     carries updated_at)
--   * 0002 (categories, brands, product_types)
--   * 0003 (products, product_specifications)
--   * 0004 (product_sources, product_media)
--   * 0005 (compatibility_rules)
--   * 0006 (user_accounts — actor references).
-- Notes:
--   * Indexes for these tables are in 0010 (history indexes).
--   * The audit trigger cannot be skipped by application code and
--     fires for direct SQL edits too (with actor_id NULL when no
--     session context was set — the change is still logged).
--   * Session context (DATABASE_SCHEMA.md §9): the triggers read
--     app.current_user_id, app.client_ip, app.user_agent,
--     app.verification_note and app.verification_source_id with
--     current_setting(..., true). SET LOCAL only works when the setting
--     and the write share one database session, so Route Handlers must
--     use a single-transaction pooled connection (pattern 1,
--     recommended) — set_audit_context() below is the single call that
--     sets all five variables at the start of that transaction. It is
--     NOT usable via supabase.rpc(): each RPC call is a separate
--     transaction and the settings would be discarded.
--   * Application-level audit rows (logins, role changes, bulk
--     operations, publish/verify as business actions) do not depend on
--     session state at all — the actor is passed explicitly as a column
--     value — so the record of who performed a business action is
--     never lost even if a trigger row's actor is NULL.
--   * RLS is enabled on both tables here; the admin-only SELECT
--     policies are in 0009. There are deliberately no INSERT policies
--     for anon/authenticated and no UPDATE/DELETE policies for anyone.
-- Source:
--   DATABASE_SCHEMA.md §2.19 (admin_audit_log), §2.17
--   (product_verification_history), §9 (session context).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- admin_audit_log
-- ---------------------------------------------------------------------------
CREATE TABLE public.admin_audit_log (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id        uuid        REFERENCES public.user_accounts (id),
  action          text        NOT NULL,
  table_name      text        NOT NULL,
  record_id       uuid,
  previous_values jsonb,
  new_values      jsonb,
  ip_address      inet,
  user_agent      text,
  created_at      timestamptz NOT NULL DEFAULT now(),

  -- New actions are added by migration, not by ad-hoc strings.
  CONSTRAINT admin_audit_log_action_check
    CHECK (action IN (
      'insert', 'update', 'delete', 'publish', 'unpublish', 'verify',
      'role_change', 'login', 'logout', 'bulk_operation'
    ))
);

COMMENT ON TABLE public.admin_audit_log IS
  'Append-only, immutable log of administrative actions and row-level changes. There are no UPDATE or DELETE policies on this table for anyone, including admins — an audit log that can be edited is not an audit log.';
COMMENT ON COLUMN public.admin_audit_log.actor_id IS
  'Nullable: NULL for system-initiated actions, or when the trigger fired without session context. The change is still logged.';
COMMENT ON COLUMN public.admin_audit_log.table_name IS
  'The table the action touched. NULL for actions with no table, e.g. login.';
COMMENT ON COLUMN public.admin_audit_log.record_id IS
  'The primary key of the row changed; nullable for actions with no single row (e.g. login, bulk_operation — bulk operations record their scope in new_values).';
COMMENT ON COLUMN public.admin_audit_log.previous_values IS
  'Row contents before the change (to_jsonb(OLD)), NULL on insert.';
COMMENT ON COLUMN public.admin_audit_log.new_values IS
  'Row contents after the change (to_jsonb(NEW)), NULL on delete.';

ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- product_verification_history
-- ---------------------------------------------------------------------------
CREATE TABLE public.product_verification_history (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id     uuid        NOT NULL REFERENCES public.products (id) ON DELETE CASCADE,
  previous_status text,
  new_status     text        NOT NULL,
  reviewed_by    uuid        REFERENCES public.user_accounts (id),
  reviewed_at    timestamptz NOT NULL DEFAULT now(),
  notes          text,
  source_id      uuid        REFERENCES public.product_sources (id),
  created_at     timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT product_verification_history_new_status_check
    CHECK (new_status IN ('unverified', 'pending', 'verified', 'disputed')),
  CONSTRAINT product_verification_history_previous_status_check
    CHECK (previous_status IS NULL
        OR previous_status IN ('unverified', 'pending', 'verified', 'disputed'))
);

COMMENT ON TABLE public.product_verification_history IS
  'A complete, append-only record of every verification status change on a product: who changed it, when, from what to what, why, and on what evidence. This is the audit trail behind the verification_status / verified_at / verified_by snapshot columns on products, which always show only the current state.';
COMMENT ON COLUMN public.product_verification_history.previous_status IS
  'NULL on the first recorded change.';
COMMENT ON COLUMN public.product_verification_history.reviewed_by IS
  'NULL when the change was made without an identifiable reviewer, e.g. direct SQL — the row is still recorded.';
COMMENT ON COLUMN public.product_verification_history.source_id IS
  'The source the verification relied on, when there is one.';

ALTER TABLE public.product_verification_history ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Generic admin audit trigger
-- Attached to the seven admin-managed tables. Fires AFTER INSERT OR
-- UPDATE OR DELETE and writes one audit row per change.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.audit_admin_change()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_actor uuid := NULLIF(current_setting('app.current_user_id', true), '')::uuid;
BEGIN
  INSERT INTO public.admin_audit_log
    (actor_id, action, table_name, record_id,
     previous_values, new_values, ip_address, user_agent)
  VALUES (
    COALESCE(v_actor, auth.uid()),
    lower(TG_OP),
    TG_TABLE_NAME,
    COALESCE((OLD).id, (NEW).id),
    CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) END,
    NULLIF(current_setting('app.client_ip', true), '')::inet,
    NULLIF(current_setting('app.user_agent', true), '')
  );
  RETURN COALESCE(NEW, OLD);
END;
$$;

COMMENT ON FUNCTION public.audit_admin_change() IS
  'Generic AFTER INSERT OR UPDATE OR DELETE trigger function that logs the row change to admin_audit_log. Attached to the seven admin-managed tables. Actor is taken from app.current_user_id session context, falling back to auth.uid().';

DROP TRIGGER IF EXISTS trg_audit_categories ON public.categories;
CREATE TRIGGER trg_audit_categories
  AFTER INSERT OR UPDATE OR DELETE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.audit_admin_change();

DROP TRIGGER IF EXISTS trg_audit_brands ON public.brands;
CREATE TRIGGER trg_audit_brands
  AFTER INSERT OR UPDATE OR DELETE ON public.brands
  FOR EACH ROW EXECUTE FUNCTION public.audit_admin_change();

DROP TRIGGER IF EXISTS trg_audit_product_types ON public.product_types;
CREATE TRIGGER trg_audit_product_types
  AFTER INSERT OR UPDATE OR DELETE ON public.product_types
  FOR EACH ROW EXECUTE FUNCTION public.audit_admin_change();

DROP TRIGGER IF EXISTS trg_audit_products ON public.products;
CREATE TRIGGER trg_audit_products
  AFTER INSERT OR UPDATE OR DELETE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.audit_admin_change();

DROP TRIGGER IF EXISTS trg_audit_product_specifications ON public.product_specifications;
CREATE TRIGGER trg_audit_product_specifications
  AFTER INSERT OR UPDATE OR DELETE ON public.product_specifications
  FOR EACH ROW EXECUTE FUNCTION public.audit_admin_change();

DROP TRIGGER IF EXISTS trg_audit_product_media ON public.product_media;
CREATE TRIGGER trg_audit_product_media
  AFTER INSERT OR UPDATE OR DELETE ON public.product_media
  FOR EACH ROW EXECUTE FUNCTION public.audit_admin_change();

DROP TRIGGER IF EXISTS trg_audit_compatibility_rules ON public.compatibility_rules;
CREATE TRIGGER trg_audit_compatibility_rules
  AFTER INSERT OR UPDATE OR DELETE ON public.compatibility_rules
  FOR EACH ROW EXECUTE FUNCTION public.audit_admin_change();

-- ---------------------------------------------------------------------------
-- Verification-history trigger
-- Writes a history row automatically whenever a product's
-- verification_status changes — no application code path can forget it.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.record_verification_change()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.verification_status IS DISTINCT FROM NEW.verification_status THEN
    INSERT INTO public.product_verification_history
      (product_id, previous_status, new_status, reviewed_by, notes, source_id)
    VALUES (
      NEW.id,
      OLD.verification_status,
      NEW.verification_status,
      NULLIF(current_setting('app.current_user_id', true), '')::uuid,
      NULLIF(current_setting('app.verification_note', true), ''),
      NULLIF(current_setting('app.verification_source_id', true), '')::uuid
    );
  END IF;
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.record_verification_change() IS
  'AFTER UPDATE OF verification_status trigger function on products. Writes one product_verification_history row per status change. Reviewer/notes/source come from app.* session context set by the Route Handler; direct SQL edits are still recorded (reviewer NULL).';

DROP TRIGGER IF EXISTS trg_record_verification_change ON public.products;
CREATE TRIGGER trg_record_verification_change
  AFTER UPDATE OF verification_status ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.record_verification_change();

-- ---------------------------------------------------------------------------
-- Session-context helper (DATABASE_SCHEMA.md §9, pattern 1)
-- Sets all five app.* variables in one call, for use as the FIRST
-- statement of an admin mutation transaction on a pooled connection.
-- The settings are transaction-local (SET LOCAL), so they can never
-- leak into another request.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_audit_context(
  p_user_id              uuid    DEFAULT NULL,
  p_client_ip            inet    DEFAULT NULL,
  p_user_agent           text    DEFAULT NULL,
  p_verification_note    text    DEFAULT NULL,
  p_verification_source_id uuid  DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  PERFORM set_config('app.current_user_id', COALESCE(p_user_id::text, ''), true);
  PERFORM set_config('app.client_ip', COALESCE(p_client_ip::text, ''), true);
  PERFORM set_config('app.user_agent', COALESCE(p_user_agent, ''), true);
  PERFORM set_config('app.verification_note', COALESCE(p_verification_note, ''), true);
  PERFORM set_config('app.verification_source_id', COALESCE(p_verification_source_id::text, ''), true);
END;
$$;

COMMENT ON FUNCTION public.set_audit_context(uuid, inet, text, text, uuid) IS
  'Sets the app.* session variables (current_user_id, client_ip, user_agent, verification_note, verification_source_id) for trigger attribution. Call as the first statement of an admin mutation transaction on a pooled connection (DATABASE_SCHEMA.md §9 pattern 1). NOT usable via supabase.rpc() — each RPC call is a separate transaction and the settings would be discarded.';

REVOKE ALL ON FUNCTION public.set_audit_context(uuid, inet, text, text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_audit_context(uuid, inet, text, text, uuid) TO authenticated, service_role;
