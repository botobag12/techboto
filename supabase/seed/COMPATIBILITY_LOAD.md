# Compatibility data — load note

What this is: the two seed files that give the compatibility checker
real data to work with. The live database has 89 products but
**zero compatibility rules and zero device profiles**, so today the
checker answers Unknown for everything. Loading these two files
fixes that. Nothing here has been loaded into the database yet —
these are files for the owner to run in the Supabase SQL editor.

## Files

- `supabase/seed/compatibility-rules.sql` — 24 rules, version 1,
  status `active`. (Fixed during validation — see below.)
- `supabase/seed/device-profiles.sql` — 10 laptop profiles for the
  owner's account. (New file.)
- This note — validation result, load instructions, test plan.

## Validation result (2026-12-10)

Checked against the live database with the read-only connector and
against the engine (`src/lib/compatibility/engine.js`).

**Rules file — two real defects found and fixed in the file.**

1. **Host-connection map had USB-C / Thunderbolt backwards.**
   A Thunderbolt port accepts USB-C devices, and a Thunderbolt dock
   needs a Thunderbolt host. The original map said the opposite in
   both directions: a Thunderbolt laptop with a plain USB-C hub was
   Incompatible, and a plain USB-C laptop with a Thunderbolt dock
   was Compatible. Fixed map:
   - `USB-C` accepts `USB-C`, `Thunderbolt 3`, `Thunderbolt 4`
   - `USB-C / USB-A` accepts all four
   - `USB-C (Thunderbolt 3)` accepts `Thunderbolt 3`, `Thunderbolt 4`
   - `USB-C (Thunderbolt 4)` accepts `Thunderbolt 4`, `Thunderbolt 3`
   - `USB-A` accepts `USB-A` only (unchanged)
2. **Thunderbolt-version rule used an ordered comparison that
   cannot express Thunderbolt backward compatibility.** A USB-C hub
   (Thunderbolt version "None") on a Thunderbolt 4 laptop was
   Incompatible, because the ordered form demands the product rank
   at least as high as the device. Rewritten as an accepts map:
   - `None` (a non-Thunderbolt product) works with any host
   - `Thunderbolt 3` works with `Thunderbolt 3` / `Thunderbolt 4` hosts
   - `Thunderbolt 4` works with `Thunderbolt 4` / `Thunderbolt 3` hosts
   - A Thunderbolt dock on a host with no Thunderbolt is Incompatible
   The rule's texts were also wrong and are fixed: the fail text had
   product and device swapped, the pass text read "Thunderbolt
   Thunderbolt 4 is supported", and the conditional text said "only
   at None speeds" for a host with no Thunderbolt. The accepts form
   cannot express "works, but at the slower speed" for a faster dock
   on a slower host — that nuance is lost until the engine gains a
   mode for it. No engine code was changed (out of scope for this
   task); the fix is data-only.

   Proof the fix matters: under the original rules, a Dell XPS 13
   with an Anker 565 USB-C Hub — a plainly compatible pairing —
   came out **Incompatible** on both the host-connection and the
   Thunderbolt rule. Under the fixed rules it is **Compatible**.
   (Traced through the real engine; see the test plan.)

**Rules file — everything else verified, no change needed.**

- All 5 category ids and both product-type ids in the file exist
  live and belong to the stated categories.
- All 23 distinct feature keys exist as spec definitions with
  matching types and enum values.
- Rule types, statuses, lifecycle (`active` + `valid_from` set +
  `valid_to` NULL), weights and the 24 deterministic UUIDv5 ids all
  check out; no duplicate (category, type, feature) combinations.
- The other ordered rules are correct as written: sensor size,
  display resolution and Ethernet speed are all "product must rank
  at least as high as the device", which is the right direction
  for those features.
- Both files parse cleanly (pglast): rules 26 statements
  (BEGIN + 24 INSERT + COMMIT), profiles 12 statements
  (BEGIN + 10 INSERT + COMMIT).

**Device profiles — 10 laptops, all specs from official
manufacturer pages** (full source list is in the header of
`device-profiles.sql`).

| Profile | Ports | Power | Displays | OS |
| --- | --- | --- | --- | --- |
| MacBook Air 13" (M4, 2025) | Thunderbolt 4 | 30 W | 2 / 5K* | macOS |
| MacBook Pro 14" (M4, 2024) | Thunderbolt 4 | 70 W | 2 / 5K* | macOS |
| MacBook Pro 16" (M3 Pro, 2023) | Thunderbolt 4 | 140 W | 2 / 5K* | macOS |
| Surface Laptop 7 13.8" (Snapdragon X, 2024) | USB-C (USB4) | 39 W | 2 / 4K | Windows |
| Dell XPS 13 9350 (2024) | Thunderbolt 4 | 60 W | 2 / 4K | Windows |
| ThinkPad X1 Carbon Gen 12 (2024) | Thunderbolt 4 | 65 W | 3 / 4K | Windows |
| HP Spectre x360 14 (2024) | Thunderbolt 4 | 65 W | 2 / 4K | Windows |
| ASUS Zenbook 14 OLED UX3405 | Thunderbolt 4 | 65 W | — | Windows |
| Samsung Galaxy Book4 Pro 14" (2024) | Thunderbolt 4 | 65 W | — | Windows |
| Framework Laptop 13 Pro (Intel Core Ultra Series 3, 2026) | Thunderbolt 4 | 100 W | — | Windows |

\* The checker has no 6K value; Apple laptops support up to 6K
over Thunderbolt, so their profiles record 5K (the highest value
the checker recognises that the laptop definitely supports).
"—" means the maker publishes no maximum-external-display figure,
so the display fields are left out and the checker returns Unknown
for displays on those three laptops. No spec was invented anywhere.
Power is the wattage of the charger that came in the box. Ethernet
is "None" for all ten (no built-in RJ45 port on any of them).

**Known limits that are NOT fixed here** (they need engine or
data work outside this task):

- TrueNAS RAID names: TrueNAS lists only `RAIDZ1 (RAID 5)` etc.,
  so a user requiring standard "RAID 5" gets Incompatible against
  TrueNAS even though RAIDZ1 is RAID 5-equivalent. The fail text
  warns the user to check the product page. The engine has no alias
  support.
- Assistive OS wording: two assistive products list only
  "Windows 11 Pro" / "Windows 10", so a device answering plain
  "Windows" is Incompatible against them. The OS values need
  normalising (separate work).
- USB4 is not distinguished from plain USB-C: the checker offers
  only "USB-C" as a device port, so a USB4 laptop (Surface Laptop 7)
  is told a Thunderbolt dock will not work. Conservative, but a
  USB4 host often can drive one. A future "USB4" device option
  would refine this.
- NAS rules cover `nas-device` only and photography rules cover
  `mirrorless-camera` only; other types in those categories have no
  rules and check as Unknown ("no rules for this product type yet").
- Thunderbolt 5 laptops cannot be represented (no enum value), so
  no M4 Pro / M4 Max MacBook Pro is included.

## Load instructions (owner, Supabase dashboard SQL editor)

**Before anything else:** the device-profiles file is already
filled in with your admin account UUID (see step 2) — no account
step is needed before loading. (If you ever create a different
admin account, the profiles stay with the account they were loaded
under; that is fine, they are the owner's starter set.)

**Step 1 — rules.** Open `supabase/seed/compatibility-rules.sql`,
paste the whole file into the SQL editor, run it. One transaction:
if it errors, nothing is inserted — fix the reported error and
re-run the whole file. Re-running is safe (`ON CONFLICT DO NOTHING`).

**Step 2 — device profiles.** Open
`supabase/seed/device-profiles.sql` and paste the whole file into
the SQL editor and run it — no replacement needed. The `user_id`
in the file is already your admin account UUID
(`01698815-80c2-4aba-b396-633bfec6bde3`, verified against the
`user_accounts` row on 2026-12-10). One transaction; re-running
is safe (`ON CONFLICT DO UPDATE` refreshes the rows). If it fails
with a foreign-key violation on `user_id`, the admin account does
not exist in Auth — create it first (Auth → Users → Add user,
tick Auto Confirm User), then re-run.

**Step 3 — verify.** Run these in the SQL editor:

```sql
select count(*) from public.compatibility_rules where status = 'active';
-- expect 24
select count(*) from public.device_profiles where user_id = '01698815-80c2-4aba-b396-633bfec6bde3';
-- expect 10
select feature_key, count(*) from public.compatibility_rules
  where status = 'active' group by feature_key order by feature_key;
-- expect 24 rows across 23 feature keys (os_support appears twice:
-- once for computer-accessories, once for assistive-technology)
```

## Test plan — run through /compatibility once loaded

All ten cases below were traced through the real engine
(`src/lib/compatibility/engine.js`) against the live product specs
before loading, and every expected outcome matched. The device
values are the saved profiles (or manual entry where noted); the
checker is manual entry today, so type the profile values in by
hand until saved profiles are wired up (Phase 8).

**Compatible**

1. **Dell XPS 13 9350 + Anker 565 USB-C Hub** — Compatible, fit
   100. Every feature passes. This is the case the original rules
   got wrong (Incompatible before the fix).
2. **MacBook Air 13" (M4, 2025) + CalDigit TS4 Thunderbolt
   Station 4** — Compatible, fit 100. Host Thunderbolt 4, 98 W
   covers 30 W, 2 displays, 8K covers the recorded 5K need,
   macOS listed, 2.5 GbE covers no Ethernet need.

**Incompatible**

3. **MacBook Pro 16" (M3 Pro, 2023) + CalDigit TS4** —
   Incompatible, power only. The TS4 delivers 98 W; the laptop
   needs 140 W. (The laptop would still charge slowly on 98 W —
   the check demands full-power delivery by design.)
4. **Surface Laptop 7 13.8" (Snapdragon X) + CalDigit TS4** —
   Incompatible, host connection + Thunderbolt version. The laptop
   has USB-C/USB4 ports, no Thunderbolt; a Thunderbolt dock needs a
   Thunderbolt host. This is the conservative USB4 answer (see
   known limits): Microsoft says the Surface Thunderbolt 4 Dock
   works with this laptop, but the checker cannot tell USB4 from
   plain USB-C.
5. **MacBook Air 13" (M4, 2025) + Anker 565 USB-C Hub** —
   Incompatible, display resolution only. The hub supports 4K; the
   profile records a 5K need (6K rounded down). Correct for the
   recorded need — lower the profile's resolution to 4K if that is
   all you need.
6. **ThinkPad X1 Carbon Gen 12 + Anker 565 USB-C Hub** —
   Incompatible, external displays only. The laptop can drive 3
   displays; the hub supports 2.
7. **Framework Laptop 13 Pro + CalDigit TS4** — Incompatible,
   power only (98 W < 100 W). Displays are also Unknown for this
   profile (no published figure), but the mandatory power failure
   decides the result.

**Conditional / Unknown**

8. **MacBook Air 13" (M4, 2025) + Anker Prime Thunderbolt 5
   Docking Station** — Conditional. Host connection and Thunderbolt
   version are **Unknown** (the product lists neither — Thunderbolt 5
   has no enum value); power (140 W), displays (3), resolution
   (8K), OS and Ethernet all pass. Note the fit score still reads
   100 — Unknown features are excluded from the score, so read the
   per-feature list, not the score alone.
9. **Manual entry: Dell XPS 13, Ethernet need 2.5 GbE + Anker 565
   USB-C Hub** — Conditional. Everything passes except Ethernet:
   the hub has 1 GbE. Ethernet is non-mandatory, so a failure
   caps the result at Conditional instead of Incompatible.
10. **Manual entry (NAS): drives SATA, "3.5-inch SATA HDD",
    8 TB, RAID 5 + TrueNAS Mini R** — Incompatible, RAID mode only.
    TrueNAS lists `RAIDZ1 (RAID 5)`, not `RAID 5`, so the standard
    name does not match. Known alias limitation, not a data error.

**Also run:** `npm test` (231 pass, 0 fail at validation time) and
a build, after any future rule change — the engine unit tests use
fixtures, so they do not depend on these seed files, but they are
the safety net for the checker itself.

## What was NOT verified

- The load itself: these files were validated (SQL parses,
  ids recompute, engine traces match) but **not executed against
  the live database** — that step is the owner's, per the task.
  The expected counts above are what to check after running them.
- Live rendering of `/compatibility` with real data: needs the
  owner's machine or a Vercel preview with the project keys.
- The saved-profile UI: `/compatibility` does not load saved
  device profiles yet (manual entry only). These profiles are
  starter data for that feature and for testing; the owner picks a
  primary device in the app once it exists.
