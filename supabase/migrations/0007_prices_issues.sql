-- ============================================================================
-- TechBoto migration 0007 — price_records, reported_data_issues
-- ============================================================================
-- Purpose:
--   Create the price-recording table (admin-only, exact prices are
--   never shown publicly at launch) and the public data-issue reporting
--   table.
-- Creates:
--   * Table public.price_records
--   * Table public.reported_data_issues
-- Depends on:
--   * 0001 (set_updated_at() helper)
--   * 0003 (products).
-- Notes:
--   * price_records has no public access at all: no policies are
--     created for it in 0009. The public price-position indicator on
--     products is derived from this table server-side, never by
--     exposing rows.
--   * reported_data_issues is the one table the public may write to
--     directly (INSERT policy in 0009, rate-limited at the Route
--     Handler). Reporters cannot read other people's reports.
--   * RLS is enabled on both tables here; policies are in 0009.
-- Source:
--   DATABASE_SCHEMA.md §2.13 (price_records), §2.16
--   (reported_data_issues).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- price_records
-- ---------------------------------------------------------------------------
CREATE TABLE public.price_records (
  id                   uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id           uuid         NOT NULL REFERENCES public.products (id) ON DELETE CASCADE,
  merchant_name        text         NOT NULL,
  merchant_url         text,
  price                numeric(12,2) NOT NULL,
  currency             text         NOT NULL,
  collected_at         timestamptz  NOT NULL,
  source_type          text         NOT NULL,
  permission_reference text,
  affiliate_link       text,
  is_active            boolean      NOT NULL DEFAULT true,
  created_at           timestamptz  NOT NULL DEFAULT now(),

  CONSTRAINT price_records_source_type_check
    CHECK (source_type IN ('affiliate_feed', 'authorised_api', 'manual_entry')),
  -- ISO 4217 currency code (USD, GBP, ...). The application normalises
  -- to uppercase before insert.
  CONSTRAINT price_records_currency_check
    CHECK (currency ~ '^[A-Z]{3}$')
);

COMMENT ON TABLE public.price_records IS
  'Price data, when collected from permitted sources. Exact prices are never shown publicly at launch; this table exists so the data is recorded correctly from day one. No public access — admin / service-role only.';
COMMENT ON COLUMN public.price_records.price IS
  'Money is never stored as a float; price values use numeric(12,2) with a currency code.';
COMMENT ON COLUMN public.price_records.permission_reference IS
  'Reference to the agreement/permission that allows this data to be collected.';
COMMENT ON COLUMN public.price_records.affiliate_link IS
  'Populated only when affiliate permission exists.';

ALTER TABLE public.price_records ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- reported_data_issues
-- ---------------------------------------------------------------------------
CREATE TABLE public.reported_data_issues (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id       uuid        NOT NULL REFERENCES public.products (id),
  reporter_user_id uuid        REFERENCES auth.users (id),
  reporter_email   text,
  issue_type       text        NOT NULL,
  field_key        text,
  description      text        NOT NULL,
  status           text        NOT NULL DEFAULT 'open',
  admin_notes      text,
  resolved_by      uuid        REFERENCES auth.users (id),
  resolved_at      timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT reported_data_issues_type_check
    CHECK (issue_type IN ('wrong_spec', 'wrong_price', 'wrong_image', 'outdated', 'other')),
  CONSTRAINT reported_data_issues_status_check
    CHECK (status IN ('open', 'investigating', 'resolved', 'rejected'))
);

COMMENT ON TABLE public.reported_data_issues IS
  'User reports of incorrect product information. Public can submit; only admins can read and resolve.';
COMMENT ON COLUMN public.reported_data_issues.reporter_email IS
  'Nullable; required when the report is anonymous (enforced by the Route Handler, not the database).';
COMMENT ON COLUMN public.reported_data_issues.field_key IS
  'Which spec/field is wrong, nullable.';

ALTER TABLE public.reported_data_issues ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_reported_data_issues_set_updated_at ON public.reported_data_issues;
CREATE TRIGGER trg_reported_data_issues_set_updated_at
  BEFORE UPDATE ON public.reported_data_issues
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
