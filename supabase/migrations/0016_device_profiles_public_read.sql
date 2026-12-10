-- 0016_device_profiles_public_read.sql
--
-- ALTERNATIVE APPROACH — PREPARED FOR OWNER REVIEW, NOT APPLIED.
--
-- The public device picker (product-page compatibility modal and
-- the /compatibility saved-device picker) currently reads profiles
-- server-side with the admin (service-role) client, restricted to
-- profiles owned by an admin account (see getPublicDeviceProfiles
-- in src/lib/compatibility/queries.js). That needs no schema
-- change and no owner action, so it is the approach in use.
--
-- This migration is the alternative, kept here so the decision is
-- recorded and reversible: a public read policy for profiles the
-- owner flags as public. Apply it only if the picker ever needs
-- to read profiles without the service-role key — for example if
-- the admin client stops being available to the public pages.
--
-- What it does:
--   1. Adds device_profiles.is_public (default false).
--   2. Allows anon/authenticated SELECT where is_public is true.
--   3. Flags the 10 starter laptops public (deterministic UUIDv5
--      ids from supabase/seed/device-profiles.sql).
--
-- What it does NOT do: it never exposes a visitor's own saved
-- devices. A profile is public only when is_public is true, and
-- only the owner (or an admin) should ever set that flag. The
-- Phase 8 saved-device feature must keep is_public false for
-- user-created profiles.
--
-- DO NOT APPLY without the owner's explicit approval: it changes
-- Row Level Security on a user table.

ALTER TABLE public.device_profiles
  ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.device_profiles.is_public IS
  'True when this profile may appear in the public device picker. Only the owner sets this, and only for the curated starter profiles.';

DROP POLICY IF EXISTS device_profiles_public_read ON public.device_profiles;
CREATE POLICY device_profiles_public_read ON public.device_profiles
  FOR SELECT TO anon, authenticated
  USING (is_public = true);

-- Flag the 10 starter laptops public (ids from
-- supabase/seed/device-profiles.sql). Run only after those rows
-- have been loaded; the UPDATE is a no-op for any id not present.
UPDATE public.device_profiles
SET is_public = true
WHERE id IN (
  '670f8bd0-7cfe-51fd-b660-102bb10b821c', -- MacBook Air 13" (M4, 2025)
  '59ded3ee-addf-59c2-a1ef-c8d58f8d0133', -- MacBook Pro 14" (M4, 2024)
  '65d39c99-d9bc-57c1-8c49-19682421f12f', -- MacBook Pro 16" (M3 Pro, 2023)
  'ab38a6de-6b13-57cc-a2c6-a1b448c3161b', -- Surface Laptop 7 13.8"
  '4d95ec78-9884-55df-a31c-c7636b63e0ef', -- Dell XPS 13 9350 (2024)
  'b77caf13-dfb4-5a05-b0a2-93e76abe673a', -- ThinkPad X1 Carbon Gen 12
  'ce940dfd-f57e-51ce-a486-91609496b91a', -- HP Spectre x360 14 (2024)
  'e95575b3-e22b-571d-a262-704590d9bfa5', -- ASUS Zenbook 14 OLED UX3405
  '8963950f-012d-52f3-9926-a0682f8acb5b', -- Samsung Galaxy Book4 Pro 14"
  '1e81d486-1605-59a3-856e-d684a8c2f253'  -- Framework Laptop 13 Pro
);
