-- ============================================================================
-- TechBoto migration 0006 — user_accounts, device_profiles,
-- saved_comparisons, saved_comparison_items
-- ============================================================================
-- Purpose:
--   Create the user-owned tables: account profiles, saved devices,
--   saved comparisons and their items.
-- Creates:
--   * Table public.user_accounts
--   * Table public.device_profiles
--   * Table public.saved_comparisons (no product_ids array — schema v2)
--   * Table public.saved_comparison_items (junction table, schema v2)
--   * Deferred FKs: compatibility_checks.device_profile_id (from 0005),
--     product_media.reviewed_by (from 0004).
-- Depends on:
--   * 0001 (set_updated_at() helper)
--   * 0002 (categories)
--   * 0003 (products)
--   * 0005 (compatibility_checks).
-- Notes:
--   * user_accounts rows are created on signup, server-side (service-
--     role client). There is deliberately no INSERT policy for
--     authenticated users in 0009: a user must never be able to create
--     their own account row with an escalated role.
--   * The 2–4 product count for a saved comparison is enforced by the
--     Route Handler inside the same transaction that inserts the items
--     (DATABASE_SCHEMA.md §2.15). The database guarantees uniqueness,
--     ordering and referential integrity through the junction table.
--   * RLS is enabled on all four tables here; policies are in 0009.
-- Source:
--   DATABASE_SCHEMA.md §2.14 (user_accounts), §2.11 (device_profiles),
--   §2.15 (saved_comparisons), §2.18 (saved_comparison_items).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- user_accounts
-- ---------------------------------------------------------------------------
CREATE TABLE public.user_accounts (
  id               uuid        PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  display_name     text,
  role             text        NOT NULL DEFAULT 'user',
  country_code     text,
  marketing_opt_in boolean     NOT NULL DEFAULT false,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT user_accounts_role_check
    CHECK (role IN ('user', 'editor', 'admin'))
);

COMMENT ON TABLE public.user_accounts IS
  'Profile data beyond what Supabase Auth stores. One row per auth user, created on signup (server-side).';
COMMENT ON COLUMN public.user_accounts.role IS
  'user | editor | admin. Role changes are admin-only and only via the service-role client — a user can never escalate their own role (enforced by the RLS WITH CHECK in 0009).';
COMMENT ON COLUMN public.user_accounts.country_code IS
  'ISO code, nullable — used for regional defaults only.';

ALTER TABLE public.user_accounts ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_user_accounts_set_updated_at ON public.user_accounts;
CREATE TRIGGER trg_user_accounts_set_updated_at
  BEFORE UPDATE ON public.user_accounts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- device_profiles
-- ---------------------------------------------------------------------------
CREATE TABLE public.device_profiles (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid        NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  name        text        NOT NULL,
  category_id uuid        NOT NULL REFERENCES public.categories (id),
  product_id  uuid        REFERENCES public.products (id),
  specs       jsonb       NOT NULL DEFAULT '{}',
  is_primary  boolean     NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.device_profiles IS
  'A user existing device, saved for reuse across compatibility checks. Owner-only; no public access.';
COMMENT ON COLUMN public.device_profiles.product_id IS
  'Set when the device is a product in our database; NULL for manually entered devices.';
COMMENT ON COLUMN public.device_profiles.specs IS
  'Key/value map of the device specifications, using the same keys as specification_definitions. Specification values only — no personal information.';

ALTER TABLE public.device_profiles ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_device_profiles_set_updated_at ON public.device_profiles;
CREATE TRIGGER trg_device_profiles_set_updated_at
  BEFORE UPDATE ON public.device_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- saved_comparisons
-- ---------------------------------------------------------------------------
CREATE TABLE public.saved_comparisons (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  public_id  text        NOT NULL UNIQUE,
  user_id    uuid        NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  title      text,
  is_public  boolean     NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.saved_comparisons IS
  'A user saved comparison (2+ products). The products live in saved_comparison_items; this table holds only the comparison itself. Schema v2: the product_ids uuid[] array is removed.';
COMMENT ON COLUMN public.saved_comparisons.public_id IS
  'Shareable id, e.g. cmp_7d2kx9. Generated server-side by the Route Handler. A short id is acceptable here: a saved comparison contains only product references and a title, no personal information.';

ALTER TABLE public.saved_comparisons ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_saved_comparisons_set_updated_at ON public.saved_comparisons;
CREATE TRIGGER trg_saved_comparisons_set_updated_at
  BEFORE UPDATE ON public.saved_comparisons
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- saved_comparison_items
-- ---------------------------------------------------------------------------
CREATE TABLE public.saved_comparison_items (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  comparison_id uuid        NOT NULL REFERENCES public.saved_comparisons (id) ON DELETE CASCADE,
  product_id    uuid        NOT NULL REFERENCES public.products (id) ON DELETE CASCADE,
  position      integer     NOT NULL,
  added_at      timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT saved_comparison_items_position_check CHECK (position >= 0),
  -- A product appears at most once per comparison.
  CONSTRAINT saved_comparison_items_unique_product
    UNIQUE (comparison_id, product_id),
  -- Positions are unambiguous (0-based display order).
  CONSTRAINT saved_comparison_items_unique_position
    UNIQUE (comparison_id, position)
);

COMMENT ON TABLE public.saved_comparison_items IS
  'Schema v2. The products in a saved comparison, one row per product, in order. Replaces the product_ids uuid[] array: the database now enforces referential integrity, uniqueness and ordering, and "comparisons containing product X" is a plain join.';

CREATE INDEX idx_saved_comparison_items_product
  ON public.saved_comparison_items (product_id);

ALTER TABLE public.saved_comparison_items ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Deferred foreign keys from 0004 / 0005
-- ---------------------------------------------------------------------------
-- device_profiles now exists, so the compatibility-check link deferred
-- from 0005 can be constrained. ON DELETE SET NULL: removing a saved
-- device must not delete the checks that used it; the check keeps its
-- frozen device_snapshot.
ALTER TABLE public.compatibility_checks
  ADD CONSTRAINT compatibility_checks_device_profile_id_fk
  FOREIGN KEY (device_profile_id) REFERENCES public.device_profiles (id)
  ON DELETE SET NULL;

-- user_accounts now exists, so the media licence reviewer link deferred
-- from 0004 can be constrained. ON DELETE SET NULL: removing an account
-- must not delete the media row it reviewed.
ALTER TABLE public.product_media
  ADD CONSTRAINT product_media_reviewed_by_fk
  FOREIGN KEY (reviewed_by) REFERENCES public.user_accounts (id)
  ON DELETE SET NULL;
