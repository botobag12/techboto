-- DRAFT — DO NOT APPLY WITHOUT OWNER APPROVAL.
--
-- TechBoto product-media storage bucket (Phase 4, slice 2).
--
-- No Supabase Storage bucket exists for this project yet (no
-- migration creates one, and none was found in the live project).
-- The signed-upload flow in src/lib/admin/media.js
-- (createMediaUploadUrl) works once this bucket exists; until
-- then the sign-upload endpoint answers 503 with a clear message.
--
-- This draft creates a PRIVATE bucket. Uploads go through
-- service-role signed URLs only (createSignedUploadUrl), so no
-- storage object policies are needed for writes — direct public
-- bucket writes stay disabled.
--
-- OPEN DECISION — how the public site reads the images:
-- a private bucket cannot be read by the public site directly.
-- Before applying, choose one of:
--   (a) Public bucket: set public = true below and add a public
--       SELECT policy only (see the commented block). Uploads
--       still go through service-role signed URLs; there is no
--       public INSERT policy, so nobody can write without one.
--   (b) Private bucket + signed read URLs: keep the bucket
--       private and generate short-lived signed read URLs
--       server-side when rendering product pages (extra work,
--       Phase 5/6 scope).
-- Option (a) is the simpler fit for public product photography;
-- option (b) keeps every read audited. Do not apply this file
-- until the owner has picked one.
--
-- Apply in the Supabase SQL editor (or via the Storage API), then
-- verify with an admin upload through /admin/media/new.

insert into storage.buckets (id, name, public)
values ('product-media', 'product-media', false)
on conflict (id) do nothing;

-- Option (a) — public reads only. Uncomment if the owner picks
-- the public bucket (and set public = true above). No INSERT,
-- UPDATE or DELETE policy is created on purpose: uploads use
-- service-role signed URLs.
--
-- create policy "Public read for product media"
-- on storage.objects for select
-- using (bucket_id = 'product-media');
