-- ============================================================================
-- TechBoto migration 0022 — privacy-friendly analytics aggregates (REVIEW ONLY)
-- ============================================================================
-- DO NOT APPLY without the owner's explicit approval. Nothing in the
-- app writes to this table today, no collector is wired, and the
-- admin dashboard reports analytics as "not configured" until both
-- this migration is applied AND a collector is approved and built.
-- Applying this file alone starts no tracking.
--
-- Design (privacy by construction):
--   * One row per (day, path_group): a daily counter, nothing else.
--   * path_group is a coarse section key ('home', 'brands',
--     'products', 'categories', 'compare', 'compatibility',
--     'guides', 'blog', 'other') — never a full URL, query string,
--     search term, slug of a private page, or referrer.
--   * NO cookies, NO IP addresses, NO user agents, NO session or
--     visitor identifiers, NO per-visitor rows. There is nothing
--     here to consent to, fingerprint with, or leak.
--   * A future collector would increment view_count server-side
--     (service role) for public page views only, excluding /admin,
--     /auth, /studio and API routes, and honouring Do Not Track /
--     Global Privacy Control by simply not counting.
--   * Retention is bounded: a scheduled job (separate approval)
--     deletes rows older than 13 months. Until then rows are
--     day-granular aggregates with no personal data.
--
-- The admin read path (src/lib/admin/directory.js
-- getAnalyticsStatus) already tolerates this table being absent
-- and reports "not configured" honestly.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.privacy_analytics_daily_counts (
  day         date NOT NULL,
  path_group  text NOT NULL
              CHECK (path_group IN (
                'home', 'brands', 'products', 'categories',
                'compare', 'compatibility', 'guides', 'blog', 'other'
              )),
  view_count  bigint NOT NULL DEFAULT 0 CHECK (view_count >= 0),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (day, path_group)
);

DROP TRIGGER IF EXISTS trg_privacy_analytics_set_updated_at
  ON public.privacy_analytics_daily_counts;
CREATE TRIGGER trg_privacy_analytics_set_updated_at
  BEFORE UPDATE ON public.privacy_analytics_daily_counts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Internal operations data: RLS on, no public policy, no anon or
-- authenticated grant. Only the service role (future collector +
-- admin dashboard reads behind requireAdmin) can touch it.
ALTER TABLE public.privacy_analytics_daily_counts
  ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.privacy_analytics_daily_counts TO service_role;

COMMENT ON TABLE public.privacy_analytics_daily_counts IS
  'Privacy-friendly daily page-view aggregates by coarse path group. No cookies, IPs, user agents or visitor identifiers. Review-only migration 0022: no collector is wired until separately approved.';
