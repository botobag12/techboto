-- TechBoto migration 0023 — one-admin site sections (REVIEW ONLY)
-- One Supabase database powers techboto.com (Smart Home) and future
-- category subdomains. Products already carry category_id, which is
-- the site filter. Directory/analytics rows gain an explicit site_key
-- so queues and aggregates can be separated without new databases.
ALTER TABLE public.directory_staging_candidates
  ADD COLUMN IF NOT EXISTS site_key text NOT NULL DEFAULT 'smart-home';
ALTER TABLE public.directory_basic_listings
  ADD COLUMN IF NOT EXISTS site_key text NOT NULL DEFAULT 'smart-home';
ALTER TABLE public.privacy_analytics_daily_counts
  ADD COLUMN IF NOT EXISTS site_key text NOT NULL DEFAULT 'smart-home';
CREATE INDEX IF NOT EXISTS directory_staging_site_status_idx
  ON public.directory_staging_candidates (site_key, status);
CREATE INDEX IF NOT EXISTS directory_basic_site_status_idx
  ON public.directory_basic_listings (site_key, status);
CREATE INDEX IF NOT EXISTS privacy_analytics_site_day_idx
  ON public.privacy_analytics_daily_counts (site_key, day);
