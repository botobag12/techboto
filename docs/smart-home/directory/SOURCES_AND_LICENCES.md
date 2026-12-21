# Discovery sources and licences

Checked 2026-12-21. "Free API" never automatically means "free to
republish". Every source feeds **private staging only**; republication
decisions are per-tier in the README. Re-check terms at enablement —
licences and limits change.

| Source | What it proves | Licence / terms posture | Automated? | Republish |
|---|---|---|---|---|
| Wikidata (`www.wikidata.org`, `query.wikidata.org`) | Brand identity, foundation, HQ, official site | Structured data CC0; descriptive User-Agent; published SPARQL/API limits — self-pace at 30/min | Yes, when enabled | Facts with provenance; corroborate vs official site for detailed |
| CSA Matter DCL | Matter VID/PID, certification per software version | Public registry; **verify current CSA terms before enabling**; no endpoint hard-coded | Only via operator-verified `DIRECTORY_MATTER_DCL_ENDPOINT` | Staging-only until terms verified |
| Open Products Facts (`world.openproductsfacts.org`) | Barcode → product/brand identity hint | ODbL database / DbCL contents / CC BY-SA images; attribution + share-alike; prefer exports over API scraping for bulk | Yes, when enabled, 10/min self-pace | Staging-only; images never imported |
| Home Assistant manifests | Brand exists, integration domain, docs link | Per-repo licence; brand names/logos are trademarks | Dataset parse only | Staging-only; **never import logos** |
| Z-Wave Alliance Certified Product Guide (`products.z-wavealliance.org`) | Z-Wave certification, frequency region, command classes | No public API/licence verified | **No — manual verification only** | Human-checked facts with source link |
| Official manufacturer site | Deciding source for detailed facts/specs | Facts only; copy/images need rights; respect robots/terms | **No automated scraping** | Verified facts with source link |

Excluded deliberately:

- Third-party Matter/product catalogues with affiliate links or
  attribution conditions that would contaminate independence.
- Retailer/marketplace APIs (prices, affiliate terms, restricted
  scraping) — TechBoto is not a store and never invents prices.
- Logo/image harvesting from any discovery source. Media follows
  the existing provenance/licensing plan; AI images are never
  product photos.

## Fetch discipline (adapters.js)

- Off by default: `DIRECTORY_DISCOVERY_SOURCES` names enabled ids;
  unknown/manual ids fail closed.
- HTTPS + host allowlist only (SSRF guard); redirects rejected.
- Descriptive User-Agent; per-source self-pacing in config.
- HTTP 429/403 is a hard stop (`provider_rate_limit_stop`) with
  `Retry-After` surfaced — never retry around a provider limit,
  never rotate identity/IP to evade one.
- Parsers are pure; tests use fixtures, no live calls.
