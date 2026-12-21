-- REVIEW ONLY. Requires migrations through 0018 for the verification
-- queries that mention product_type_id. Idempotent; no deletes.
-- Registers ONLY the already-verified generic smart-home category
-- image (Pexels 4790266, verified 2026-12-10; see
-- public/images/categories/README.md and IMAGE_AND_DATA_SOURCES.md §8)
-- and assigns it where no category image is set yet.
-- Inserts NO Unsplash candidate, NO brand logo and NO AI image:
-- product_media rows for active brands/categories are publicly
-- readable under the 0009 RLS policy regardless of licence status,
-- so unverified media must stay out of the database entirely.
-- Creator name was not recorded in 2026-12-10 and stays null until
-- re-verified on the Pexels photo page; attribution is not required
-- under the Pexels License.

begin;

insert into public.product_media (
  category_id, media_type, storage_path, original_url, alt_text,
  caption, source_name, creator, licence, attribution_required,
  attribution_text, licence_verified_at, is_ai_generated,
  licence_evidence_url, permission_reference, commercial_use_allowed
)
select
  c.id, 'editorial', 'categories/smart-home.jpg',
  'https://images.pexels.com/photos/4790266/pexels-photo-4790266.jpeg',
  'A smart speaker on a coffee table in a living room',
  'Generic editorial image; not a product photograph.',
  'Pexels', null, 'Pexels License', false, null,
  '2026-12-10'::timestamptz, false,
  'https://images.pexels.com/photos/4790266/pexels-photo-4790266.jpeg',
  'Pexels photo 4790266; licence verified 2026-12-10 (public/images/categories/README.md)',
  true
from public.categories c
where c.slug = 'smart-home'
  and not exists (
    select 1 from public.product_media m
     where m.storage_path = 'categories/smart-home.jpg'
       and m.media_type = 'editorial'
  );

-- Assign only where unset; never overwrite an existing choice.
update public.categories c
   set image_id = m.id
  from public.product_media m
 where c.slug = 'smart-home'
   and c.image_id is null
   and m.storage_path = 'categories/smart-home.jpg'
   and m.media_type = 'editorial'
   and m.commercial_use_allowed is true;

commit;

-- ---------------------------------------------------------------------
-- Brand-logo assignment template (commented; one brand at a time,
-- only after the logo file is acquired from the brand's official
-- press/media resources, terms recorded, and the file stored locally).
-- Replace every <...> placeholder; never run as-is.
--
-- insert into public.product_media (
--   brand_id, media_type, storage_path, original_url, alt_text,
--   source_name, creator, licence, attribution_required,
--   licence_verified_at, is_ai_generated, licence_evidence_url,
--   permission_reference, commercial_use_allowed, width_px, height_px
-- )
-- select b.id, 'logo', 'brands/<brand-slug>-logo.svg',
--        '<official press/media source URL>', '<Brand name> logo',
--        '<Brand name> official press/media resources', '<Brand owner>',
--        'Trademark; nominative identification only, no endorsement',
--        false, now(), false, '<official terms URL>',
--        '<terms/permission note + date>', true, <width>, <height>
--   from public.brands b where b.slug = '<brand-slug>'
--    and not exists (select 1 from public.product_media m
--                     where m.storage_path = 'brands/<brand-slug>-logo.svg');
-- update public.brands b set logo_media_id = m.id
--   from public.product_media m
--  where b.slug = '<brand-slug>' and b.logo_media_id is null
--    and m.storage_path = 'brands/<brand-slug>-logo.svg'
--    and m.media_type = 'logo' and m.commercial_use_allowed is true;
-- ---------------------------------------------------------------------

-- Verification queries (read-only; run after the transaction above).
-- 1. Category assignment:
-- select c.slug, c.image_id, m.storage_path, m.licence,
--        m.commercial_use_allowed, m.licence_verified_at
--   from public.categories c
--   left join public.product_media m on m.id = c.image_id
--  where c.slug = 'smart-home';
-- 2. Brands still on the initial-letter tile fallback (expected: all):
-- select slug, name from public.brands
--  where is_active and logo_media_id is null order by name;
-- 3. Media that must not be public (expect zero rows):
-- select id, media_type, storage_path, commercial_use_allowed,
--        licence_verified_at, is_ai_generated
--   from public.product_media
--  where commercial_use_allowed is not true
--     or licence_verified_at is null
--     or (is_ai_generated and media_type = 'product_photo')
--     or (media_type = 'logo' and brand_id is null);
-- 4. Subcategories still text-only (expected: all, until candidates
--    are verified/downloaded or illustrations generated):
-- select pt.slug, pt.name, pt.image_id
--   from public.product_types pt
--   join public.categories c on c.id = pt.category_id
--  where c.slug = 'smart-home' and pt.is_active
--  order by pt.sort_order;
