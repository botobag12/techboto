-- Archive 10 superseded old basic product listings (2026-12-21).
-- These rows came from the early directory basic seed
-- (smart-home-directory/03_basic_listings_batch2.sql) and were
-- superseded by the researched products phase: each is a generic
-- or duplicate-slug version of a detailed flagship (e.g. rachio-3
-- vs rachio-3-smart-sprinkler-controller) or was replaced in its
-- brand's researched list. Archiving (not deleting) them makes
-- the visible total consistent: 200 detailed Sanity profiles +
-- 1,334 basic-only listings = 1,534 distinct products.
-- Reversible: set status back to 'basic-approved' to restore.
-- Idempotent: re-running updates zero rows once archived.

update public.directory_basic_listings
set status = 'archived'
where entity_type = 'product'
  and status = 'basic-approved'
  and slug in (
    'chamberlain-secure-view-opener',
    'ge-cync-indoor-camera',
    'ge-cync-smart-bulb',
    'imou-cruiser',
    'moen-flo-smart-water-monitor',
    'moen-smart-leak-detector',
    'rachio-3',
    'simplisafe-outdoor-camera',
    'yeelight-lightstrip',
    'yeelight-smart-bulb'
  )
returning slug, status;

-- Verification: expect archived_old = 10 and
-- basic_approved_products = 1482 (1,492 distinct basic rows
-- seeded - 10 archived; of those, 148 flagship rows are deduped
-- against detailed Sanity profiles in the UI merge, leaving
-- 1,334 basic-only visible + 200 detailed = 1,534).
select
  count(*) filter (where status = 'archived' and slug in (
    'chamberlain-secure-view-opener','ge-cync-indoor-camera',
    'ge-cync-smart-bulb','imou-cruiser','moen-flo-smart-water-monitor',
    'moen-smart-leak-detector','rachio-3','simplisafe-outdoor-camera',
    'yeelight-lightstrip','yeelight-smart-bulb')) as archived_old,
  count(*) filter (where status = 'basic-approved') as basic_approved_products
from public.directory_basic_listings
where entity_type = 'product';
