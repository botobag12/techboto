# Compatibility rules audit — 2026-12-22

## Finding
The checker only loaded the Supabase catalogue (58 smart-home products) and
asked one generic smart-home workflow (protocols / Matter / has-hub) for
every product. The 1,534 detailed Sanity productProfiles (100 brands,
18 product types) were not checkable, and Sanity-only product pages had
no compatibility modal. Compare likewise only covers catalogue products
with structured spec definitions; Sanity profiles compare via their
detailed specifications on product/brand pages, same-type only.

## Fix (smart-home rules v1, `src/lib/compatibility/smart-home.js`)
- All 1,534 Sanity detailed products are in the checker picker
  (search + product-type filter, paged rendering), deduped by slug
  against the catalogue.
- Per-type questions only: ecosystem, integration mode, hub protocols,
  plus the type's own fit check — lock door type, thermostat heating
  system, camera/doorbell power + storage, bulb fitting, switch/dimmer
  neutral wire, plug load, sensor/leak placement. A window sensor is
  never asked door, heating, wiring or fitting questions.
- Deterministic verdicts from structured protocols/ecosystems/countries
  plus specification evidence. Missing evidence = Unknown, never
  Compatible. Mandatory Unknown => overall Unknown (not recommended).
  Mandatory explicit mismatch => Incompatible. Ecosystem not listed =
  Unknown (coverage 62%), not a false failure. Keyword evidence for
  physical fit = Conditional (confirm exact variant), not Compatible.
  Brand-hub/app acceptable turns a protocol mismatch Conditional;
  must-join-my-hub keeps it Incompatible. Apple Home via Matter alone
  is Conditional until controller/device-type support is confirmed.
- Sanity-only product pages now carry the compatibility modal with the
  per-type workflow; catalogue pages with a Sanity profile use it too.
- No SQL needed: rules are versioned in code because detailed products
  live in Sanity; the legacy Supabase rule table still serves
  catalogue-only products. No Sanity content changed.

## Coverage audit (published Sanity, 2026-12-22)
- productTypeSlug 1,534/100% across 18 types; protocols 1,454 (94.8%),
  ecosystems 951 (62.0%), countriesAvailable 713 (46.5%),
  specifications 1,334 (87.0%; 200 flagship profiles predate the field).
- Sample run (Alexa + all hub protocols + UK) over all 1,534:
  Compatible/Conditional/Unknown/Incompatible split is dominated by
  Conditional/Unknown because ecosystem/country/type-fit evidence is
  often unrecorded — honest, and the checker lists exactly what to
  confirm. Proprietary-protocol products (DECT ULE, Homematic IP,
  io-homecontrol, brand alarm radios) correctly fail must-join-hub
  and pass as Conditional with brand hub/app acceptable.

## Compare rules
Same product type only; missing specification = "Not specified",
counts for nobody, never a leader; deterministic scoring with our
pick always named. Unchanged — already correct.
