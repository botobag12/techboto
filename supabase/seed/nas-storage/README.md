# NAS Supabase SQL pack — run sheet


One Supabase database, one admin. Smart Home is `smart-home`, NAS is
`nas-storage` (category slug = site_key). This pack adds the NAS
catalogue beside Smart Home; it never deletes, truncates, renames or
unpublishes anything, and shared brands keep one row with existing
profile fields preserved.

Catalogue in this pack: **20 brands / 225 products**,
127 spec definitions, 2254 spec rows,
331 sources, 225 product photos
(0 products honestly without an exact image),
20 brand logos (0 brands without a
verified logo — no substitute is inserted).
Manifest hash: `fb5d376fcc0c7a7a0288f04078ef26e60a303230704e4a742919d2d31c02a7cb`

## Exact run order (Supabase SQL editor, one file at a time)

1. `00_preflight.sql` — read-only. Keep the output (Smart Home baseline).
2. `supabase/migrations/0024_site_isolation.sql` — site_key columns,
   per-site uniqueness, cross-section guards. Idempotent.
3. `00_preflight.sql` again — section 7 must now show every site_key.
4. `01_taxonomy_brands.sql` — NAS category, 10 product types, 20 brands.
5. `02_products.sql` — 225 products as draft/unverified.
6. `03_spec_definitions.sql` — 127 definitions (legacy typed
   NAS-device keys keep their type; exact text uses `_detail` keys).
7. `04_sources.sql` — 331 official sources.
8. `05_specs.sql` — 2254 verified spec rows, source-linked.
9. `06_media_logos.sql` — 225 product photos, 20 logos,
   primary/logo pointers. `commercial_use_allowed` stays false
   (editorial/nominative use, provenance recorded).
10. `07_verify_publish.sql` — gate-checks 225/20, sources and
    specs, then publishes only the catalogue set and records the
    licence-override reason in the audit log.
11. `08_verification.sql` — read-only proof. Smart Home counts must
    match the preflight baseline exactly.
12. `09_archive_legacy_extras.sql` — archives only the four confirmed
    legacy extras (two Buffalo duplicates and two ZimaCube rows), so
    published NAS reconciles at 225 products / 20 brands.
    Nothing is deleted.

## Stop conditions

Stop, run nothing further, and report the exact output/error if:

- preflight section 3 lists a catalogue slug in another category;
- preflight section 4 shows a brand name mismatch you do not recognise;
- preflight section 5 lists legacy NAS products outside the catalogue
  and you have not decided keep-vs-archive (the pack never deletes
  them; the NAS total may then exceed 225 while the catalogue
  set still reconciles at 225/20);
- any file raises an exception (each write file is one transaction,
  so a failure changes nothing in that file);
- verification section 5 shows any isolation count above 0.

## Rerun safety

Every write is an upsert by slug/key with deterministic UUIDv5 ids.
Rerunning any file, or the whole pack, converges to the same state:
products are never unpublished or unverified by a rerun, brand
profile fields and existing logos are preserved, legacy sources are
not duplicated, and the publish audit row is inserted once.

## Expected verification

- NAS published + verified catalogue products: **225**
- Distinct brands behind them: **20**
- Products without sources: **0**; spec rows: **2254**
- Products with primary media: **225** (the other
  0 have no verified exact image yet)
- Isolation violations: **0** across the board
- Smart Home counts: **unchanged** from the preflight baseline

After the pack, check the admin: Smart Home and NAS & Storage
sections show separate counts, brands, types, specs, media, sources,
issues, rules and directory queues; the NAS section reconciles at
225 published products / 20 brands.
