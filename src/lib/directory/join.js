/**
 * Join layer: Sanity (detailed editorial) + Supabase (structured
 * catalogue + compatibility) + basic listing (approved, noindex).
 *
 * Precedence, by field kind — never by "newest wins":
 * - Identity/slug: Supabase published row, else Sanity profile, else
 *   approved basic listing. A slug mismatch never silently merges.
 * - Structured facts (specs, verification, price position):
 *   Supabase only. Sanity prose can explain, never override.
 * - Editorial (summary/body/history/SEO): Sanity detailed profile,
 *   else Supabase description, else basic-listing summary.
 * - Compatibility verdict: deterministic engine over verified
 *   Supabase specs only. Without a user setup it is `unknown`;
 *   ecosystem labels from any source are not a verdict.
 * - Indexability: detailed (Sanity profile or published Supabase
 *   product with verified data) only. Basic = noindex, no sitemap.
 */
import { listingVisibility } from "./staging.js";

function firstText(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function mergeSources(...lists) {
  const seen = new Map();
  for (const list of lists) {
    for (const source of list ?? []) {
      const url = source?.url ?? source?.sourceUrl ?? null;
      if (!url) continue;
      seen.set(url, {
        title: source.title ?? null,
        url,
        official: source.official === true || source.source_type === "official",
        accessedAt: source.accessedAt ?? source.accessed_at ?? null,
      });
    }
  }
  return [...seen.values()];
}

export function joinBrandDirectory({ supabaseBrand = null, sanityProfile = null, basicListing = null, products = [] } = {}) {
  const slug = supabaseBrand?.slug ?? sanityProfile?.slug ?? basicListing?.slug ?? null;
  if (!slug) return null;
  if (sanityProfile && sanityProfile.slug !== slug) return null;
  if (basicListing && basicListing.slug !== slug) return null;

  const detailed = Boolean(sanityProfile || supabaseBrand);
  const visibility = detailed
    ? listingVisibility("detailed-published")
    : listingVisibility(basicListing?.status ?? "discovered");
  if (!visibility.public) return null;

  return {
    entityType: "brand",
    slug,
    href: `/brands/${slug}`,
    tier: visibility.tier,
    indexable: visibility.indexable,
    inSitemap: visibility.inSitemap,
    name: firstText(sanityProfile?.title, supabaseBrand?.name, basicListing?.name),
    summary: firstText(
      sanityProfile?.summary,
      supabaseBrand?.profile_summary,
      supabaseBrand?.description,
      basicListing?.summary,
    ),
    body: sanityProfile?.body ?? null,
    history: firstText(sanityProfile?.history, supabaseBrand?.history),
    foundationYear: sanityProfile?.foundationYear ?? supabaseBrand?.foundation_year ?? null,
    headquarters: firstText(sanityProfile?.headquarters, supabaseBrand?.headquarters),
    countryOfOrigin: firstText(sanityProfile?.countryOfOrigin, supabaseBrand?.country_of_origin),
    countriesServed: sanityProfile?.countriesServed ?? basicListing?.countries ?? [],
    officialWebsiteUrl: firstText(
      sanityProfile?.officialWebsiteUrl,
      supabaseBrand?.website_url,
      basicListing?.officialWebsiteUrl,
    ),
    ecosystems: sanityProfile?.ecosystems ?? basicListing?.ecosystems ?? [],
    seo: {
      title: firstText(sanityProfile?.seoTitle),
      description: firstText(sanityProfile?.seoDescription),
    },
    lastVerifiedAt: firstText(sanityProfile?.lastVerifiedAt, supabaseBrand?.last_verified_at),
    sources: mergeSources(sanityProfile?.sources, basicListing?.sources),
    products,
    provenance: {
      supabase: Boolean(supabaseBrand),
      sanity: Boolean(sanityProfile),
      basicListing: Boolean(basicListing),
    },
  };
}

/**
 * Compatibility summary for a directory product. `evaluation` is the
 * deterministic engine result when a user setup was supplied;
 * otherwise the honest default is unknown with the checkable
 * feature list, never a guessed compatible.
 */
export function compatibilitySummary({ evaluation = null, applicableRules = [], verifiedSpecKeys = [] } = {}) {
  if (evaluation) {
    return {
      status: evaluation.overallStatus,
      summary: evaluation.summary,
      recommendation: evaluation.recommendation,
      fitScore: evaluation.fitScore,
      featureResults: evaluation.featureResults,
      unknownQuestions: evaluation.unknownQuestions,
      basis: "deterministic-rules-verified-specs",
    };
  }
  return {
    status: "unknown",
    summary:
      "Compatibility depends on your hub, protocols and region. " +
      "Run the compatibility check with your setup for a verdict.",
    recommendation: "Cannot recommend yet — no setup was provided to check against.",
    fitScore: null,
    featureResults: [],
    unknownQuestions: applicableRules
      .filter((rule) => rule.is_mandatory)
      .map((rule) => `Check: ${rule.feature_label}`),
    checkableFeatures: applicableRules.map((rule) => ({
      featureKey: rule.feature_key,
      featureLabel: rule.feature_label,
      mandatory: rule.is_mandatory === true,
      hasVerifiedSpec: verifiedSpecKeys.includes(rule.feature_key),
    })),
    basis: "no-user-setup",
  };
}

export function joinProductDirectory({
  supabaseProduct = null,
  sanityProfile = null,
  basicListing = null,
  specs = [],
  sources = [],
  compatibility = null,
} = {}) {
  const slug = supabaseProduct?.slug ?? sanityProfile?.slug ?? basicListing?.slug ?? null;
  if (!slug) return null;
  if (sanityProfile && sanityProfile.slug !== slug) return null;
  if (basicListing && basicListing.slug !== slug) return null;

  const detailed = Boolean(sanityProfile || supabaseProduct?.status === "published");
  const visibility = detailed
    ? listingVisibility("detailed-published")
    : listingVisibility(basicListing?.status ?? "discovered");
  if (!visibility.public) return null;

  return {
    entityType: "product",
    slug,
    href: `/products/${slug}`,
    tier: visibility.tier,
    indexable: visibility.indexable,
    inSitemap: visibility.inSitemap,
    name: firstText(sanityProfile?.title, supabaseProduct?.name, basicListing?.name),
    model: firstText(supabaseProduct?.model, basicListing?.model),
    brand: {
      name: firstText(supabaseProduct?.brands?.name, basicListing?.brandName),
      slug: firstText(supabaseProduct?.brands?.slug, sanityProfile?.brandSlug, basicListing?.brandSlug),
    },
    productTypeSlug: firstText(sanityProfile?.productTypeSlug, basicListing?.productTypeSlug),
    summary: firstText(sanityProfile?.summary, supabaseProduct?.description, supabaseProduct?.tagline, basicListing?.summary),
    body: sanityProfile?.body ?? null,
    ecosystems: sanityProfile?.ecosystems ?? basicListing?.ecosystems ?? [],
    protocols: sanityProfile?.protocols ?? [],
    countriesAvailable: sanityProfile?.countriesAvailable ?? basicListing?.countries ?? [],
    regionalVariants: sanityProfile?.regionalVariants ?? [],
    compatibilityNotes: firstText(sanityProfile?.compatibilityNotes),
    verificationStatus: supabaseProduct?.verification_status ?? "unverified",
    // Relative tag only; exact prices never leave the backend.
    pricePosition: supabaseProduct?.price_position ?? null,
    specs,
    compatibility: compatibility ?? compatibilitySummary({}),
    seo: {
      title: firstText(sanityProfile?.seoTitle),
      description: firstText(sanityProfile?.seoDescription),
    },
    lastVerifiedAt: firstText(sanityProfile?.lastVerifiedAt),
    sources: mergeSources(sanityProfile?.sources, sources, basicListing?.sources),
    provenance: {
      supabase: Boolean(supabaseProduct),
      sanity: Boolean(sanityProfile),
      basicListing: Boolean(basicListing),
    },
  };
}

/** Sitemap entries: detailed only, with truthful lastModified. */
export function directorySitemapEntries(joinedList, siteUrl) {
  return (joinedList ?? [])
    .filter((entry) => entry?.inSitemap && entry?.indexable)
    .map((entry) => ({
      url: `${String(siteUrl).replace(/\/$/, "")}${entry.href}`,
      ...(entry.lastVerifiedAt ? { lastModified: entry.lastVerifiedAt } : {}),
    }));
}

/**
 * Categories: Sanity-published smartHomeCategory documents are the
 * dynamic taxonomy; the built-in type list is only a fallback seed
 * so the site never shows an empty category surface before the
 * first Studio publish. A Sanity category with a matching slug
 * overrides name/description; a new slug adds a category with no
 * code change.
 */
export function joinCategories({ sanityCategories = [], fallbackTypes = [] } = {}) {
  const bySlug = new Map();
  for (const [slug, name, description] of fallbackTypes) {
    bySlug.set(slug, {
      slug,
      name,
      description,
      parentSlug: null,
      sortOrder: 100,
      buyingChecks: [],
      ecosystems: [],
      source: "taxonomy-seed",
      href: `/categories/smart-home?type=${slug}`,
    });
  }
  for (const category of sanityCategories ?? []) {
    if (!category?.slug || !category?.title) continue;
    const existing = bySlug.get(category.slug);
    bySlug.set(category.slug, {
      slug: category.slug,
      name: category.title,
      description: firstText(category.summary, existing?.description),
      body: category.body ?? null,
      parentSlug: category.parentSlug ?? null,
      sortOrder: category.sortOrder ?? existing?.sortOrder ?? 100,
      buyingChecks: category.buyingChecks ?? [],
      ecosystems: category.ecosystems ?? [],
      seo: {
        title: firstText(category.seoTitle),
        description: firstText(category.seoDescription),
      },
      lastVerifiedAt: firstText(category.lastVerifiedAt),
      sources: category.sources ?? [],
      source: "sanity",
      href: `/categories/smart-home?type=${category.slug}`,
    });
  }
  return [...bySlug.values()].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
  );
}
