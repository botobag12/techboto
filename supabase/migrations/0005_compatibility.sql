-- ============================================================================
-- TechBoto migration 0005 — compatibility_rules and compatibility_checks
-- ============================================================================
-- Purpose:
--   Create the compatibility engine's data tables: versioned rules and
--   saved check results, plus the single-row token lookup function.
-- Creates:
--   * Table public.compatibility_rules (versioning columns, lifecycle
--     CHECKs, immutability trigger, active/version unique indexes)
--   * Table public.compatibility_checks (256-bit token public_id,
--     rule_version_ids, rules_snapshot, rules_version_hash)
--   * Function public.get_compatibility_check(p_token text)
--     — SECURITY DEFINER single-row lookup for anonymous results.
-- Depends on:
--   * 0001 (pgcrypto for gen_random_bytes, set_updated_at() helper)
--   * 0002 (categories, product_types)
--   * 0003 (products).
-- Notes:
--   * compatibility_checks.device_profile_id references
--     public.device_profiles, created in 0006. The column is created
--     here (nullable, no constraint yet) and the foreign key is added
--     in 0006.
--   * There is deliberately NO public SELECT policy on
--     compatibility_checks (policies are in 0009). Anonymous results
--     are returned only through get_compatibility_check(); owners read
--     their own rows.
--   * get_compatibility_check() is SECURITY DEFINER so it can read the
--     row regardless of RLS, but it can return at most the one row
--     matching the token with is_public = true. EXECUTE is granted
--     only to anon and authenticated (revoked from PUBLIC).
-- Source:
--   DATABASE_SCHEMA.md §2.10 (compatibility_rules), §2.12
--   (compatibility_checks), §4.8 (no enumerable results).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- compatibility_rules
-- ---------------------------------------------------------------------------
CREATE TABLE public.compatibility_rules (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id      uuid        NOT NULL REFERENCES public.categories (id),
  product_type_id  uuid        REFERENCES public.product_types (id),
  feature_key      text        NOT NULL,
  feature_label    text        NOT NULL,
  rule_type        text        NOT NULL,
  expected_value   jsonb,
  is_mandatory     boolean     NOT NULL DEFAULT false,
  weight           numeric(4,2) NOT NULL DEFAULT 1.00,
  pass_text        text,
  fail_text        text,
  unknown_text     text,
  conditional_text text,
  version          integer     NOT NULL DEFAULT 1,
  status           text        NOT NULL DEFAULT 'draft',
  valid_from       timestamptz,
  valid_to         timestamptz,
  superseded_by    uuid        REFERENCES public.compatibility_rules (id),
  created_by       uuid        REFERENCES auth.users (id),
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT compatibility_rules_rule_type_check
    CHECK (rule_type IN (
      'exact_match', 'set_includes', 'set_intersects',
      'numeric_min', 'numeric_max', 'numeric_range', 'boolean_required'
    )),
  CONSTRAINT compatibility_rules_status_check
    CHECK (status IN ('draft', 'active', 'superseded', 'retired')),
  -- Lifecycle invariants: an active version has a start and no end; a
  -- superseded version has an end and a successor; a retired version
  -- has an end; a draft has no lifecycle dates enforced.
  CONSTRAINT compatibility_rules_lifecycle_check
    CHECK (
      (status = 'active' AND valid_from IS NOT NULL AND valid_to IS NULL)
      OR (status = 'superseded' AND valid_to IS NOT NULL AND superseded_by IS NOT NULL)
      OR (status = 'retired' AND valid_to IS NOT NULL)
      OR (status = 'draft')
    ),
  CONSTRAINT compatibility_rules_valid_range_check
    CHECK (valid_to IS NULL OR valid_to >= valid_from)
);

COMMENT ON TABLE public.compatibility_rules IS
  'The compatibility engine data. Each rule tests one feature of a product against the user device profile. Rules are data, not code — adding a rule never requires a deploy.';
COMMENT ON COLUMN public.compatibility_rules.version IS
  'Schema v2. Monotonically increasing per (category, product type, feature). Editing a rule creates a new version row; versions are immutable once active.';
COMMENT ON COLUMN public.compatibility_rules.status IS
  'Schema v2. draft | active | superseded | retired. Replaces the v1 is_active boolean — a boolean cannot express the lifecycle of a versioned rule.';
COMMENT ON COLUMN public.compatibility_rules.superseded_by IS
  'Schema v2. The version that replaced this one. Self-referential FK.';
COMMENT ON COLUMN public.compatibility_rules.product_type_id IS
  'Nullable: NULL means the rule applies to all product types in the category.';
COMMENT ON COLUMN public.compatibility_rules.expected_value IS
  'The required value(s), in canonical units. Semantics depend on rule_type.';
COMMENT ON COLUMN public.compatibility_rules.is_mandatory IS
  'Mandatory failure forces overall Incompatible.';

ALTER TABLE public.compatibility_rules ENABLE ROW LEVEL SECURITY;

-- Exactly one active version per feature. product_type_id is nullable
-- (NULL = rule applies to all types in the category), and PostgreSQL
-- treats NULLs as distinct in a unique index — so the index uses
-- COALESCE to a fixed zero UUID for the category-wide case.
CREATE UNIQUE INDEX uq_compatibility_rules_active
  ON public.compatibility_rules (
    category_id,
    COALESCE(product_type_id, '00000000-0000-0000-0000-000000000000'::uuid),
    feature_key
  ) WHERE status = 'active';

CREATE UNIQUE INDEX uq_compatibility_rules_version
  ON public.compatibility_rules (
    category_id,
    COALESCE(product_type_id, '00000000-0000-0000-0000-000000000000'::uuid),
    feature_key,
    version
  );

-- Immutability: an active, superseded or retired version may only
-- change status, valid_to and superseded_by — the three columns the
-- versioning operation itself writes. Every other column is frozen.
-- Draft rows may be edited freely; they have never been used to
-- evaluate a check.
CREATE OR REPLACE FUNCTION public.prevent_rule_version_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.status IN ('active', 'superseded', 'retired') THEN
    IF (OLD.id, OLD.category_id, OLD.product_type_id, OLD.feature_key,
        OLD.feature_label, OLD.rule_type, OLD.expected_value,
        OLD.is_mandatory, OLD.weight, OLD.pass_text, OLD.fail_text,
        OLD.unknown_text, OLD.conditional_text, OLD.version,
        OLD.valid_from, OLD.created_by, OLD.created_at)
       IS DISTINCT FROM
       (NEW.id, NEW.category_id, NEW.product_type_id, NEW.feature_key,
        NEW.feature_label, NEW.rule_type, NEW.expected_value,
        NEW.is_mandatory, NEW.weight, NEW.pass_text, NEW.fail_text,
        NEW.unknown_text, NEW.conditional_text, NEW.version,
        NEW.valid_from, NEW.created_by, NEW.created_at) THEN
      RAISE EXCEPTION
        'rule version % is immutable once %; create a new version instead',
        OLD.id, OLD.status;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_compatibility_rules_immutability ON public.compatibility_rules;
CREATE TRIGGER trg_compatibility_rules_immutability
  BEFORE UPDATE ON public.compatibility_rules
  FOR EACH ROW EXECUTE FUNCTION public.prevent_rule_version_mutation();

-- A version that has ever been active is kept for audit. Only drafts
-- (which have never been used to evaluate a check) may be deleted.
CREATE OR REPLACE FUNCTION public.prevent_rule_version_delete()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.status <> 'draft' THEN
    RAISE EXCEPTION
      'cannot delete rule version % with status %; versions that have been active are kept for audit',
      OLD.id, OLD.status;
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_compatibility_rules_no_delete ON public.compatibility_rules;
CREATE TRIGGER trg_compatibility_rules_no_delete
  BEFORE DELETE ON public.compatibility_rules
  FOR EACH ROW EXECUTE FUNCTION public.prevent_rule_version_delete();

DROP TRIGGER IF EXISTS trg_compatibility_rules_set_updated_at ON public.compatibility_rules;
CREATE TRIGGER trg_compatibility_rules_set_updated_at
  BEFORE UPDATE ON public.compatibility_rules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- compatibility_checks
-- ---------------------------------------------------------------------------
CREATE TABLE public.compatibility_checks (
  id                 uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  public_id          text        NOT NULL UNIQUE
                     DEFAULT encode(gen_random_bytes(32), 'hex'),
  user_id            uuid        REFERENCES auth.users (id),
  product_id         uuid        NOT NULL REFERENCES public.products (id),
  device_profile_id  uuid,
  device_snapshot    jsonb       NOT NULL,
  product_snapshot   jsonb       NOT NULL,
  rule_version_ids   uuid[]      NOT NULL DEFAULT '{}',
  rules_snapshot     jsonb       NOT NULL,
  rules_version_hash text        NOT NULL,
  overall_status     text        NOT NULL,
  fit_score          integer,
  feature_results    jsonb       NOT NULL,
  is_public          boolean     NOT NULL DEFAULT true,
  created_at         timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT compatibility_checks_status_check
    CHECK (overall_status IN ('compatible', 'conditional', 'incompatible', 'unknown')),
  CONSTRAINT compatibility_checks_fit_score_check
    CHECK (fit_score IS NULL OR (fit_score >= 0 AND fit_score <= 100))
);

COMMENT ON TABLE public.compatibility_checks IS
  'A saved compatibility check result. Created by the engine; shareable by URL. Contains no personal information by design — snapshots hold specification values only.';
COMMENT ON COLUMN public.compatibility_checks.public_id IS
  'Schema v2. A 256-bit random token (64 hex characters). Replaces the v1 short id, which was enumerable. Generated server-side; the DEFAULT here is defence in depth for direct inserts.';
COMMENT ON COLUMN public.compatibility_checks.device_profile_id IS
  'FK to device_profiles.id. Constraint added in 0006 once device_profiles exists.';
COMMENT ON COLUMN public.compatibility_checks.device_snapshot IS
  'The device specs as evaluated (frozen at check time). Specification values only — no names, emails, IP addresses or free-text identifiers. A device name supplied in the request is display-only and is never persisted.';
COMMENT ON COLUMN public.compatibility_checks.rule_version_ids IS
  'Schema v2. The exact compatibility_rules.id values evaluated.';
COMMENT ON COLUMN public.compatibility_checks.rules_snapshot IS
  'Schema v2. The full text of the evaluated rules, frozen at check time: per rule, feature_key, rule_type, expected_value, is_mandatory, weight, the four explanation texts and version.';
COMMENT ON COLUMN public.compatibility_checks.rules_version_hash IS
  'Schema v2. SHA-256 hex of the canonical JSON of rules_snapshot, computed by the Route Handler when the check is saved. The results endpoint recomputes it to verify the snapshot has not been altered.';
COMMENT ON COLUMN public.compatibility_checks.fit_score IS
  'Optional 0–100 weighted fit score; never presented as a probability.';
COMMENT ON COLUMN public.compatibility_checks.is_public IS
  'Default true for anonymous checks (results are shareable by link; no personal data is stored in them). A token lookup returns the row only when is_public = true.';

ALTER TABLE public.compatibility_checks ENABLE ROW LEVEL SECURITY;

-- Single-row token lookup (schema v2). There is deliberately no public
-- SELECT policy on this table: anonymous results are returned only
-- through this SECURITY DEFINER function, which can return at most the
-- one row matching the token with is_public = true. There is no list
-- endpoint and no way to enumerate checks.
CREATE OR REPLACE FUNCTION public.get_compatibility_check(p_token text)
RETURNS SETOF public.compatibility_checks
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public, pg_temp
AS $$
  SELECT * FROM public.compatibility_checks
   WHERE public_id = p_token AND is_public = true;
$$;

COMMENT ON FUNCTION public.get_compatibility_check(text) IS
  'Anonymous compatibility-result lookup by 256-bit token. Returns at most the single matching public row. SECURITY DEFINER so it can read past RLS; EXECUTE is granted only to anon and authenticated.';

REVOKE ALL ON FUNCTION public.get_compatibility_check(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_compatibility_check(text) TO anon, authenticated;
