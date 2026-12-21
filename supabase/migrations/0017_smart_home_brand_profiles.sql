-- Review before applying. Additive only; preserves all existing data/URLs.
alter table public.brands add column if not exists foundation_year integer check (foundation_year between 1500 and 2100);
alter table public.brands add column if not exists headquarters text;
alter table public.brands add column if not exists history text;
alter table public.brands add column if not exists profile_summary text;
alter table public.brands add column if not exists source_urls jsonb not null default '[]'::jsonb;
alter table public.brands add column if not exists last_verified_at timestamptz;
comment on column public.brands.history is 'Verified brand history from official sources; leave null when unverified.';
-- Future smart-home product types, inserted only when category exists.
insert into public.product_types (category_id,name,slug,description,sort_order,is_active)
select id,v.name,v.slug,v.description,v.sort_order,true from public.categories c
cross join (values
('Smart lock','smart-lock','Smart locks and entry control.',80),
('Smart thermostat','smart-thermostat','Thermostats and climate control.',90),
('Security camera','security-camera','Cameras and video doorbells.',100),
('Smart appliance','smart-appliance','Connected home appliances.',110)
) as v(name,slug,description,sort_order)
where c.slug='smart-home'
on conflict (category_id,slug) do update set name=excluded.name,description=excluded.description,is_active=true;
