-- ============================================================================
-- TechBoto migration 0014 — rate-limit store (APPLIED 2026-12-10 ~02:12 PKT,
-- verified live: rate_limits table + check_rate_limit + prune_rate_limits)
-- ============================================================================
-- Purpose:
--   Back the public-endpoint rate limiter (SECURITY.md §6, Phase 2
--   decision) with a Supabase table + function, so the limiter works
--   across Vercel's serverless instances without a new vendor.
--   Vercel Edge Config / Upstash Redis remain the documented production
--   option: the limiter library (src/lib/rate-limit/) is store-agnostic
--   and the store swaps when Vercel is connected. Until then this
--   table is the store; an in-memory limiter is not acceptable
--   (it does not survive cold starts).
-- Creates:
--   * Table public.rate_limits (fixed-window counters, keyed by a
--     hashed client identifier — raw IPs are never stored).
--   * Function public.check_rate_limit(p_key, p_limit,
--     p_window_seconds) — atomically increments the counter for the
--     current fixed window and reports whether the request is allowed.
--   * Function public.prune_rate_limits() — deletes windows older
--     than 24 hours (call from a daily job; Phase 9).
-- Depends on:
--   * Nothing (standalone table).
-- Notes:
--   * RLS is enabled with NO policies: only the SECURITY DEFINER
--     functions touch this table, and only the service-role client
--     calls them. There is no public read or write path.
--   * Fixed windows (not sliding): a burst at a window boundary can
--     briefly exceed the limit. That is acceptable for abuse
--     throttling at this scale; the Redis store can use a sliding
--     window if it ever matters.
--   * DRAFT: this file is not applied to any database. Applying it
--     needs the owner's approval, like migrations 0001–0013.
--     (Applied 2026-12-10 ~02:12 PKT with owner approval.)
-- Source:
--   SECURITY.md §6; DATABASE_SCHEMA.md §4 (RLS approach).
-- ============================================================================

CREATE TABLE public.rate_limits (
  key          text        NOT NULL,
  window_start timestamptz NOT NULL,
  count        integer     NOT NULL DEFAULT 1,

  PRIMARY KEY (key, window_start),
  CONSTRAINT rate_limits_count_check CHECK (count >= 1)
);

COMMENT ON TABLE public.rate_limits IS
  'Fixed-window rate-limit counters. Keys are hashed client identifiers (preset + SHA-256 of the IP); raw IPs are never stored. Only the SECURITY DEFINER functions below touch this table.';

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- check_rate_limit(p_key, p_limit, p_window_seconds)
-- Atomically increments the counter for the current fixed window and
-- reports whether the request is within the limit. Returns one row:
-- allowed, remaining (requests left in this window, 0 when denied),
-- reset_at (when the current window ends).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
RETURNS TABLE (allowed boolean, remaining integer, reset_at timestamptz)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_window_start timestamptz :=
    to_timestamp(
      floor(extract(epoch FROM now()) / p_window_seconds)
      * p_window_seconds
    );
  v_reset_at timestamptz :=
    v_window_start + make_interval(secs => p_window_seconds);
  v_count integer;
BEGIN
  IF p_limit IS NULL OR p_limit < 1 THEN
    RAISE EXCEPTION 'check_rate_limit: p_limit must be a positive integer';
  END IF;
  IF p_window_seconds IS NULL OR p_window_seconds < 1 THEN
    RAISE EXCEPTION 'check_rate_limit: p_window_seconds must be a positive integer';
  END IF;

  INSERT INTO public.rate_limits (key, window_start, count)
  VALUES (p_key, v_window_start, 1)
  ON CONFLICT (key, window_start)
  DO UPDATE SET count = public.rate_limits.count + 1
  RETURNING public.rate_limits.count INTO v_count;

  RETURN QUERY SELECT
    v_count <= p_limit,
    GREATEST(p_limit - v_count, 0),
    v_reset_at;
END;
$$;

COMMENT ON FUNCTION public.check_rate_limit(text, integer, integer) IS
  'Fixed-window rate-limit check. Atomically increments the counter for (key, current window) and reports allowed / remaining / reset_at. SECURITY DEFINER so the service-role client can call it; the table has no public policies.';

REVOKE ALL ON FUNCTION public.check_rate_limit(text, integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(text, integer, integer) TO service_role;

-- ---------------------------------------------------------------------------
-- prune_rate_limits()
-- Deletes windows older than 24 hours. Call from a daily job (Phase 9);
-- harmless to run any time.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.prune_rate_limits()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_deleted integer;
BEGIN
  DELETE FROM public.rate_limits
   WHERE window_start < now() - interval '24 hours';
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END;
$$;

COMMENT ON FUNCTION public.prune_rate_limits() IS
  'Deletes rate-limit windows older than 24 hours. Returns the number of rows deleted.';

REVOKE ALL ON FUNCTION public.prune_rate_limits() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.prune_rate_limits() TO service_role;
