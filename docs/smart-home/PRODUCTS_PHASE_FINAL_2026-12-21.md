# TechBoto Smart Home — products phase final (2026-12-21)

All 100 detailed brands now have product batches 1–20.

## Final honest totals

- Detailed Sanity product profiles published: **200** (2 flagships × 100 brands),
  verified published perspective.
- Distinct products across the 100 brands: **1,534**
  (200 detailed + 1,334 basic-only long-tail listings).
- Remaining 20 brands (batches 17–20): **248 distinct products**
  (40 detailed + 208 basic-only), from 205 newly prepared basic listings
  plus pre-existing seed rows.
- The ~2,000 aim was not padded to: many brands have genuinely narrow
  official ranges (for example Glue 2, Ambi Climate 3, Mysa 4, Bold 4,
  August 5, Homey 5). Variants, bundles, colours, accessories and
  regional SKUs were not counted as separate models.

## SQL sequence for batches 17–20

Run in order, each verification after its batch:

48, 49, 50, 51, 52, 53, 54, 55 in
`supabase/seed/smart-home-products/`.

Expected basic-approved rows: batch 17 five brands × 17; batch 18
hager/theben/steinel/doorbird 17, mysa 4; batch 19 flair 8,
keen-home 7, sensibo 7, ambi-climate 3, bold 4; batch 20 tedee 12,
glue 2, igloohome 18, ultraloq 15, lockly 15.

## Count consistency (2026-12-21, after SQL 16–55 run)

UI first showed 1,554, then 1,544 after the three-source product
merge fix (catalogue + Sanity detailed + basic, deduped by slug).
The remaining 10 were old basic-seed rows from
`smart-home-directory/03_basic_listings_batch2.sql`, superseded by
the researched batches (generic/duplicate-slug versions of detailed
flagships). SQL `56_archive_superseded_old_basic_products.sql`
archives them (reversible, no delete), giving the consistent
visible total: 200 detailed + 1,334 basic-only = **1,534**.
