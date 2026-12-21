# TechBoto one-admin multi-site model

One admin dashboard and one Supabase database serve every TechBoto website.
Each website is a site section keyed by its category slug:

- `smart-home` — techboto.com, live focus and clean template
- `photography`, `nas-storage`, `computer-accessories`,
  `assistive-technology` — future subdomains, data kept and isolated

## Isolation rules

1. Public queries for a site must filter by that site's `category_id`
   (Smart Home already does this centrally in `src/lib/products/queries.js`).
2. Brands appear on a site only through products in that site's category.
3. Admin defaults to Smart Home; another site or All sites is explicit
   via `?site=`. Dashboard, products, brands and directory preserve it.
4. Directory staging/basic listings and analytics gain `site_key`
   (migration 0023, review before applying); defaults are `smart-home`.
5. No separate admin or database per subdomain. A future product-specific
   domain is another registry entry in `src/lib/admin/sites.js` plus its
   category/site filter — same template, same management.

## Adding a future site

Add the registry entry, point the subdomain deployment at the same
database with its site/category filter, give it its own sitemap,
canonicals and analytics `site_key`, and reuse the Smart Home
directory/admin template unchanged.
