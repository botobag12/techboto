# TechBoto Smart Home Information Centre
Branch: restructure-smart-home (local only until Rahat approves push/deploy)
Positioning: one category, Smart Home, worldwide brands/products. Existing non-smart-home URLs/data preserved for SEO, removed from primary discovery.
Brand profile standard: description, foundation year, headquarters, history, official website, products, specifications, sources, last verified. Unverified fields stay blank.
Editorial: blogs/guides/question guides authoritative (we recommend/our pick/we would choose), evidence, no invented testing/prices/ratings. UK/USA/international targeting is backend editorial planning only, never a public claim.
Compatibility: deterministic, four statuses, missing never compatible, mandatory failure not compatible, never recommend major missing.
Compare: same product type only, always our pick where evidence allows, missing Not specified.
API: /api/v1 health/categories/brands/products/search; slim summaries, pagination, no exact prices.
Performance: production build, slim payloads, 2 cards mobile/4 desktop, hourly ISR.
Wave 1 order: controllers, locks, climate, security, regional brands, Z-Wave. Official manufacturer sources only, drafts/SQL review before applying/publishing.
Deploy gates: Rahat local production test, migration 0017 review/apply, wave SQL review, Vercel repo decision, explicit merge/deploy go, live verification, sitemap/priority indexing.
