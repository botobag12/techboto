-- REVIEW ONLY — do not apply without owner approval. Additive only.
-- Purpose: give smart-home subcategories (product_types) an assignable
-- generic editorial image, mirroring categories.image_id and
-- brands.logo_media_id, and add guards the image policy already states.
-- Depends on: 0002 (product_types), 0004 (product_media).
-- No data is changed and no RLS policy is changed by this file.
-- NOTE: product_media_public_read (0009) exposes media for active
-- brands/categories regardless of licence status, so unverified or
-- candidate media rows must never be inserted. Tightening that policy
-- to require commercial_use_allowed = true and a licence verification
-- date is a separate reviewed change after checking live rows.

alter table public.product_media
  add column if not exists product_type_id uuid
    references public.product_types (id) on delete set null;
alter table public.product_media
  add column if not exists width_px integer
    check (width_px is null or width_px > 0);
alter table public.product_media
  add column if not exists height_px integer
    check (height_px is null or height_px > 0);

alter table public.product_types
  add column if not exists image_id uuid
    references public.product_media (id) on delete set null;

comment on column public.product_media.product_type_id is
  'Subcategory this generic editorial image illustrates (e.g. smart-lock). Never set for a product photograph of a specific model.';
comment on column public.product_types.image_id is
  'FK to product_media.id (generic subcategory editorial image or labelled illustration). Null = text-only card / placeholder.';
comment on column public.product_media.width_px is
  'Intrinsic width of the stored file, for layout-shift-free rendering.';
comment on column public.product_media.height_px is
  'Intrinsic height of the stored file, for layout-shift-free rendering.';

create index if not exists idx_product_media_brand
  on public.product_media (brand_id) where brand_id is not null;
create index if not exists idx_product_media_category
  on public.product_media (category_id) where category_id is not null;
create index if not exists idx_product_media_product_type
  on public.product_media (product_type_id) where product_type_id is not null;

-- Guards from IMAGE_AND_DATA_SOURCES.md §2.3/§2.4. NOT VALID so the
-- migration cannot fail on pre-existing rows; audit, fix, then validate:
--   select id, media_type, is_ai_generated, brand_id, product_id
--     from public.product_media
--    where (is_ai_generated and media_type = 'product_photo')
--       or (media_type = 'logo' and (brand_id is null or product_id is not null or is_ai_generated));
--   alter table public.product_media validate constraint product_media_ai_not_product_photo;
--   alter table public.product_media validate constraint product_media_logo_shape;
do $$
begin
  if not exists (select 1 from pg_constraint
                  where conname = 'product_media_ai_not_product_photo') then
    alter table public.product_media
      add constraint product_media_ai_not_product_photo
      check (not is_ai_generated or media_type <> 'product_photo')
      not valid;
  end if;
  if not exists (select 1 from pg_constraint
                  where conname = 'product_media_logo_shape') then
    alter table public.product_media
      add constraint product_media_logo_shape
      check (media_type <> 'logo'
             or (brand_id is not null and product_id is null
                 and not is_ai_generated))
      not valid;
  end if;
end $$;
