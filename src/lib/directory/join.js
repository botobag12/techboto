/**
 * Join layer: Sanity (detailed editorial) + Supabase (structured
 * catalogue + compatibility) + basic listing (approved, noindex).
 *
 * Precedence, by field kind — never by "newest wins":
 * - Identity/slug: Supabase published row, else Sanity profile, else
 *   approved basic listing. A slug mismatch never silently merges.
 * - Structured facts (specs, verification, price position):
 *   Supabase only. Sanity prose can explain, never override. Where
 *   Sanity carries a descriptive identity copy (model number), the
 *   Supabase value wins and Sanity is only a fallback.
 * - Editorial (summary/body/history/SEO/verdict/strengths/
 *   considerations/FAQs/support & warranty): Sanity detailed
 *   profile, else Supabase description, else basic-listing summary.
 *   The editorial verdict is owned judgement with evidence — it is
 *   never a compatibility verdict or a rating.
 * - Compatibility verdict: deterministic engine over verified
 *   Supabase specs only. Without a user setup it is `unknown`;
 *   ecosystem labels from any source are not a verdict.
 * - Indexability: detailed (Sanity profile or published Supabase
 *   product with verified data) only. Basic = noindex, no sitemap.
 *   The Sanity `listingTier` is editorial intent only: it is
 *   surfaced as `editorialListingTier` and can never upgrade a
 *   basic listing or downgrade a published detailed profile.
 * - Backend-only Sanity fields (`workflowStatus`, `targetMarkets`,
 *   `internalNotes`) are never copied into join output, even if a
 *   caller hands them in — UK/US/international targeting is never
 *   a public claim.
 * - Media provenance: a Sanity logo is only exposed for display
 *   with confirmed commercial use and never when AI-generated
 *   (mirroring brandLogoImage for Supabase media). A featured
 *   image with recorded provenance requires confirmed commercial
 *   use; a legacy featured image with no provenance recorded yet
 *   reports `displayAllowed: null` (unknown) rather than silently
 *   becoming unlicensed. AI images are labelled illustrative.
 *
 * Backward compatibility: profiles published before the deeper
 * editorial fields existed join with null/empty defaults for every
 * new key; no existing key changes meaning.
 */
import { listingVisibility } from "./staging.js";
import { SITE } from "../site-config.js";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VERDICT_STANCES = new Set([
  "recommended",
  "recommended-with-conditions",
  "neutral",
  "not-recommended",
  "insufficient-evidence",
]);
const VERIFICATION_STATUSES = new Set([
  "unverified",
  "pending",
  "verified",
  "disputed",
]);
const LISTING_TIERS = new Set(["detailed", "basic"]);
const SUPPORT_CHANNELS = new Set([
  "help-centre",
  "email",
  "phone",
  "live-chat",
  "community-forum",
  "repair-centre",
  "warranty-registration",
]);
const ILLUSTRATIVE_IMAGE_LABEL = "Illustrative image — not a product photograph";

/**
 * First non-empty trimmed string, else null.
 * @param {...unknown} values
 * @returns {string|null}
 */
function firstText(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

/**
 * Trimmed, de-duplicated string list; non-strings dropped.
 * @param {unknown[]} [values]
 * @returns {string[]}
 */
function cleanStringList(values) {
  const seen = new Set();
  const out = [];
  for (const value of values ?? []) {
    const text = firstText(value);
    if (!text || seen.has(text)) continue;
    seen.add(text);
    out.push(text);
  }
  return out;
}

/**
 * Valid slugs only, de-duplicated, self-reference dropped.
 * @param {unknown[]} [values]
 * @param {string|null} [selfSlug]
 * @returns {string[]}
 */
function cleanSlugList(values, selfSlug = null) {
  return cleanStringList(values).filter(
    (slug) => SLUG_PATTERN.test(slug) && slug !== selfSlug,
  );
}

/**
 * ISO alpha-2 country codes, upper-cased and de-duplicated.
 * @param {unknown[]} [values]
 * @returns {string[]}
 */
function cleanCountryList(values) {
  return cleanStringList(
    (values ?? []).map((code) =>
      typeof code === "string" ? code.toUpperCase() : code,
    ),
  ).filter((code) => /^[A-Z]{2}$/.test(code));
}

/**
 * Merge source lists by URL into one normalised shape.
 * @param {...(object[]|null|undefined)} lists
 * @returns {object[]}
 */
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

/**
 * Authoritative editorial verdict, or null when the profile has
 * none yet. An unrecognised stance is dropped, never guessed.
 * @param {object|null|undefined} verdict
 * @returns {object|null}
 */
function normalizeVerdict(verdict) {
  if (!verdict || typeof verdict !== "object") return null;
  const normalized = {
    stance: VERDICT_STANCES.has(verdict.stance) ? verdict.stance : null,
    headline: firstText(verdict.headline),
    summary: firstText(verdict.summary),
    recommendation: firstText(verdict.recommendation),
    bestFor: cleanStringList(verdict.bestFor),
    notFor: cleanStringList(verdict.notFor),
  };
  const hasContent =
    normalized.stance ||
    normalized.headline ||
    normalized.summary ||
    normalized.recommendation ||
    normalized.bestFor.length ||
    normalized.notFor.length;
  return hasContent ? normalized : null;
}

/**
 * FAQs with both a question and an answer; incomplete rows drop.
 * @param {object[]} [faqs]
 * @returns {object[]}
 */
function normalizeFaqs(faqs) {
  const out = [];
  for (const faq of faqs ?? []) {
    const question = firstText(faq?.question);
    const answer = firstText(faq?.answer);
    if (question && answer) out.push({ question, answer });
  }
  return out;
}

/**
 * Support & warranty block, or null when nothing is recorded.
 * @param {object|null|undefined} block
 * @returns {object|null}
 */
function normalizeSupportWarranty(block) {
  if (!block || typeof block !== "object") return null;
  const warrantyYears =
    typeof block.warrantyYears === "number" &&
    Number.isFinite(block.warrantyYears) &&
    block.warrantyYears >= 0
      ? block.warrantyYears
      : null;
  const normalized = {
    supportSummary: firstText(block.supportSummary),
    supportUrl: firstText(block.supportUrl),
    supportChannels: cleanStringList(block.supportChannels).filter((channel) =>
      SUPPORT_CHANNELS.has(channel),
    ),
    warrantySummary: firstText(block.warrantySummary),
    warrantyYears,
    warrantyRegions: cleanCountryList(block.warrantyRegions),
    warrantyUrl: firstText(block.warrantyUrl),
    repairAndReturnsSummary: firstText(block.repairAndReturnsSummary),
    warrantyChecks: cleanStringList(block.warrantyChecks),
  };
  const hasContent = Object.values(normalized).some((value) =>
    Array.isArray(value) ? value.length > 0 : value !== null,
  );
  return hasContent ? normalized : null;
}

/**
 * Image/logo provenance, or null when no provenance object was
 * recorded at all. Booleans are strict: only `true` confirms
 * commercial use, attribution or AI generation.
 * @param {object|null|undefined} provenance
 * @returns {object|null}
 */
function normalizeProvenance(provenance) {
  if (!provenance || typeof provenance !== "object") return null;
  const keys = [
    "sourceName",
    "sourceUrl",
    "licence",
    "attributionRequired",
    "attributionText",
    "commercialUseAllowed",
    "licenceEvidenceUrl",
    "permissionReference",
    "isAiGenerated",
    "licenceVerifiedAt",
  ];
  if (!keys.some((key) => key in provenance)) return null;
  return {
    sourceName: firstText(provenance.sourceName),
    sourceUrl: firstText(provenance.sourceUrl),
    licence: firstText(provenance.licence),
    attributionRequired: provenance.attributionRequired === true,
    attributionText: firstText(provenance.attributionText),
    commercialUseAllowed: provenance.commercialUseAllowed === true,
    licenceEvidenceUrl: firstText(provenance.licenceEvidenceUrl),
    permissionReference: firstText(provenance.permissionReference),
    isAiGenerated: provenance.isAiGenerated === true,
    licenceVerifiedAt: firstText(provenance.licenceVerifiedAt),
  };
}

/**
 * Featured image with provenance and display discipline. The raw
 * Sanity image object is preserved (asset reference, hotspot) so
 * existing image-url handling keeps working; alt/caption,
 * provenance, illustrative labelling and displayAllowed ride
 * alongside. displayAllowed: true only with confirmed commercial
 * use, false when provenance is recorded without confirmation,
 * null for a legacy image with no provenance recorded yet.
 * @param {object|null|undefined} profile
 * @returns {object}
 */
function normalizeFeaturedImage(profile) {
  const provenance = normalizeProvenance(profile?.featuredImageProvenance);
  const image = profile?.featuredImage;
  if (!image || typeof image !== "object") {
    return { featuredImage: null, featuredImageProvenance: provenance };
  }
  const isIllustrative = provenance?.isAiGenerated === true;
  return {
    featuredImage: {
      ...image,
      alt: firstText(image.alt),
      caption: firstText(image.caption),
      provenance,
      isIllustrative,
      illustrativeLabel: isIllustrative ? ILLUSTRATIVE_IMAGE_LABEL : null,
      displayAllowed: provenance ? provenance.commercialUseAllowed : null,
    },
    featuredImageProvenance: provenance,
  };
}

/**
 * Brand logo with trademark discipline: the image itself is only
 * exposed when commercial use is confirmed and it is not
 * AI-generated; otherwise image is null and the caller falls back
 * to an initial-letter tile. Provenance is exposed either way so
 * the basis (or its absence) is transparent.
 * @param {object|null|undefined} profile
 * @returns {object|null}
 */
function normalizeLogo(profile) {
  const provenance = normalizeProvenance(profile?.logoProvenance);
  const logo = profile?.logo;
  const hasLogo = Boolean(logo && typeof logo === "object");
  if (!hasLogo && !provenance) return null;
  const displayAllowed =
    hasLogo &&
    provenance?.commercialUseAllowed === true &&
    provenance?.isAiGenerated !== true;
  return {
    image: displayAllowed ? logo : null,
    alt: hasLogo ? firstText(logo.alt) : null,
    caption: hasLogo ? firstText(logo.caption) : null,
    provenance,
    displayAllowed,
  };
}

/**
 * Editorial verification of the Sanity prose. Status is null when
 * the profile predates the field — unknown, never guessed as
 * verified or unverified.
 * @param {object|null|undefined} profile
 * @param {string|null} [fallbackLastVerifiedAt]
 * @returns {{status: string|null, lastVerifiedAt: string|null}}
 */
function editorialVerification(profile, fallbackLastVerifiedAt = null) {
  return {
    status: VERIFICATION_STATUSES.has(profile?.verificationStatus)
      ? profile.verificationStatus
      : null,
    lastVerifiedAt: firstText(profile?.lastVerifiedAt, fallbackLastVerifiedAt),
  };
}

/**
 * The deeper editorial block shared by brand/product/category
 * join output. Backend-only profile fields are never read here.
 * @param {object|null|undefined} profile
 * @returns {object}
 */
function editorialBlock(profile) {
  const { featuredImage, featuredImageProvenance } = normalizeFeaturedImage(profile);
  return {
    verdict: normalizeVerdict(profile?.verdict),
    strengths: cleanStringList(profile?.strengths),
    considerations: cleanStringList(profile?.considerations),
    faqs: normalizeFaqs(profile?.faqs),
    supportAndWarranty: normalizeSupportWarranty(profile?.supportAndWarranty),
    featuredImage,
    featuredImageProvenance,
    editorialListingTier: LISTING_TIERS.has(profile?.listingTier)
      ? profile.listingTier
      : null,
  };
}

/**
 * Related-slug lists for the given keys, cleaned against self.
 * @param {object|null|undefined} profile
 * @param {string[]} keys
 * @param {string} selfSlug
 * @returns {object}
 */
function relatedSlugLists(profile, keys, selfSlug) {
  const out = {};
  for (const key of keys) out[key] = cleanSlugList(profile?.[key], selfSlug);
  return out;
}

/**
 * Join one brand: Supabase identity + Sanity editorial + basic listing.
 * @param {object} [input]
 * @param {object|null} [input.supabaseBrand]
 * @param {object|null} [input.sanityProfile]
 * @param {object|null} [input.basicListing]
 * @param {object[]} [input.products]
 * @returns {object|null}
 */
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

  const verification = editorialVerification(
    sanityProfile,
    supabaseBrand?.last_verified_at,
  );
  const identity = {
    legalName: firstText(sanityProfile?.legalName, supabaseBrand?.legal_name),
    aliases: cleanStringList(sanityProfile?.aliases ?? supabaseBrand?.aliases),
    parentCompanyName: firstText(
      sanityProfile?.parentCompanyName,
      supabaseBrand?.parent_company_name,
    ),
    parentBrandSlug: firstText(sanityProfile?.parentBrandSlug),
    brandType: firstText(sanityProfile?.brandType),
    foundationYear: sanityProfile?.foundationYear ?? supabaseBrand?.foundation_year ?? null,
    headquarters: firstText(sanityProfile?.headquarters, supabaseBrand?.headquarters),
    headquartersCountry: firstText(
      sanityProfile?.headquartersCountry,
      supabaseBrand?.headquarters_country,
    ),
    countryOfOrigin: firstText(sanityProfile?.countryOfOrigin, supabaseBrand?.country_of_origin),
  };

  return {
    entityType: "brand",
    slug,
    href: `/brands/${slug}`,
    tier: visibility.tier,
    // Authoritative public tier (alias of tier); the Sanity
    // listingTier intent rides separately as editorialListingTier.
    listingTier: visibility.tier,
    indexable: visibility.indexable,
    inSitemap: visibility.inSitemap,
    name: firstText(sanityProfile?.title, supabaseBrand?.name, basicListing?.name),
    identity,
    legalName: identity.legalName,
    aliases: identity.aliases,
    parentCompanyName: identity.parentCompanyName,
    parentBrandSlug: identity.parentBrandSlug,
    brandType: identity.brandType,
    summary: firstText(
      sanityProfile?.summary,
      supabaseBrand?.profile_summary,
      supabaseBrand?.description,
      basicListing?.summary,
    ),
    body: sanityProfile?.body ?? null,
    history: firstText(sanityProfile?.history, supabaseBrand?.history),
    foundationYear: identity.foundationYear,
    headquarters: identity.headquarters,
    headquartersCountry: identity.headquartersCountry,
    countryOfOrigin: identity.countryOfOrigin,
    countriesServed: cleanCountryList(
      sanityProfile?.countriesServed ?? basicListing?.countries,
    ),
    officialWebsiteUrl: firstText(
      sanityProfile?.officialWebsiteUrl,
      supabaseBrand?.website_url,
      basicListing?.officialWebsiteUrl,
    ),
    supportUrl: firstText(
      sanityProfile?.supportUrl,
      sanityProfile?.supportAndWarranty?.supportUrl,
      supabaseBrand?.support_url,
    ),
    ecosystems: cleanStringList(sanityProfile?.ecosystems ?? basicListing?.ecosystems),
    productTypeSlugs: cleanSlugList(sanityProfile?.productTypeSlugs),
    logo: normalizeLogo(sanityProfile),
    ...editorialBlock(sanityProfile),
    ...relatedSlugLists(
      sanityProfile,
      ["relatedBrandSlugs", "relatedProductSlugs", "relatedCategorySlugs", "relatedGuideSlugs"],
      slug,
    ),
    seo: {
      title: firstText(sanityProfile?.seoTitle),
      description: firstText(sanityProfile?.seoDescription),
    },
    // Structured status wins where Supabase carries one; otherwise
    // the editorial status (null when the profile predates it).
    verificationStatus: firstText(supabaseBrand?.verification_status) ?? verification.status,
    editorialVerification: verification,
    lastVerifiedAt: verification.lastVerifiedAt,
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
 * @param {object} [input]
 * @param {object|null} [input.evaluation]
 * @param {object[]} [input.applicableRules]
 * @param {string[]} [input.verifiedSpecKeys]
 * @returns {object}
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

/**
 * Join one product: Supabase facts + Sanity editorial + basic listing.
 * @param {object} [input]
 * @param {object|null} [input.supabaseProduct]
 * @param {object|null} [input.sanityProfile]
 * @param {object|null} [input.basicListing]
 * @param {object[]} [input.specs]
 * @param {object[]} [input.sources]
 * @param {object|null} [input.compatibility]
 * @returns {object|null}
 */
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

  const verification = editorialVerification(sanityProfile);
  const brandSlug = firstText(
    supabaseProduct?.brands?.slug,
    sanityProfile?.brandSlug,
    basicListing?.brandSlug,
  );
  const productTypeSlug = firstText(sanityProfile?.productTypeSlug, basicListing?.productTypeSlug);
  // Supabase model is the structured fact; Sanity modelNumber and
  // the basic listing are fallbacks only.
  const model = firstText(supabaseProduct?.model, sanityProfile?.modelNumber, basicListing?.model);
  const identity = {
    brandSlug,
    productTypeSlug,
    modelNumber: model,
    manufacturerPartNumber: firstText(sanityProfile?.manufacturerPartNumber),
    gtin: firstText(sanityProfile?.gtin),
    productLine: firstText(sanityProfile?.productLine),
    generation: firstText(sanityProfile?.generation),
    releaseYear:
      typeof sanityProfile?.releaseYear === "number" ? sanityProfile.releaseYear : null,
    aliases: cleanStringList(sanityProfile?.aliases),
  };

  return {
    entityType: "product",
    slug,
    href: `/products/${slug}`,
    tier: visibility.tier,
    listingTier: visibility.tier,
    indexable: visibility.indexable,
    inSitemap: visibility.inSitemap,
    name: firstText(sanityProfile?.title, supabaseProduct?.name, basicListing?.name),
    model,
    identity,
    manufacturerPartNumber: identity.manufacturerPartNumber,
    gtin: identity.gtin,
    productLine: identity.productLine,
    generation: identity.generation,
    releaseYear: identity.releaseYear,
    aliases: identity.aliases,
    brand: {
      name: firstText(supabaseProduct?.brands?.name, basicListing?.brandName),
      slug: brandSlug,
    },
    productTypeSlug,
    summary: firstText(sanityProfile?.summary, supabaseProduct?.description, supabaseProduct?.tagline, basicListing?.summary),
    body: sanityProfile?.body ?? null,
    ecosystems: cleanStringList(sanityProfile?.ecosystems ?? basicListing?.ecosystems),
    protocols: cleanStringList(sanityProfile?.protocols),
    countriesAvailable: cleanCountryList(
      sanityProfile?.countriesAvailable ?? basicListing?.countries,
    ),
    regionalVariants: (sanityProfile?.regionalVariants ?? [])
      .map((variant) => ({
        region: firstText(variant?.region),
        model: firstText(variant?.model),
        notes: firstText(variant?.notes),
      }))
      .filter((variant) => variant.region),
    compatibilityNotes: firstText(sanityProfile?.compatibilityNotes),
    setupRequirements: cleanStringList(sanityProfile?.setupRequirements),
    ...editorialBlock(sanityProfile),
    ...relatedSlugLists(
      sanityProfile,
      [
        "relatedProductSlugs",
        "alternativeProductSlugs",
        "relatedBrandSlugs",
        "relatedCategorySlugs",
        "relatedGuideSlugs",
      ],
      slug,
    ),
    // Structured verification stays Supabase-only; the Sanity
    // editorial status rides separately and never overrides it.
    verificationStatus: supabaseProduct?.verification_status ?? "unverified",
    editorialVerification: verification,
    // Relative tag only; exact prices never leave the backend.
    pricePosition: supabaseProduct?.price_position ?? null,
    specs,
    compatibility: compatibility ?? compatibilitySummary({}),
    seo: {
      title: firstText(sanityProfile?.seoTitle),
      description: firstText(sanityProfile?.seoDescription),
    },
    lastVerifiedAt: verification.lastVerifiedAt,
    sources: mergeSources(sanityProfile?.sources, sources, basicListing?.sources),
    provenance: {
      supabase: Boolean(supabaseProduct),
      sanity: Boolean(sanityProfile),
      basicListing: Boolean(basicListing),
    },
  };
}

/**
 * Sitemap entries: detailed only, with truthful lastModified.
 * @param {object[]} joinedList
 * @param {string} siteUrl
 * @returns {object[]}
 */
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
 * code change. Seed and Sanity entries share one output shape,
 * with empty/null defaults for the deeper editorial fields.
 * @param {object} [input]
 * @param {object[]} [input.sanityCategories]
 * @param {Array} [input.fallbackTypes]
 * @returns {object[]}
 */
export function joinCategories({ sanityCategories = [], fallbackTypes = [], categorySlug = SITE.categorySlug } = {}) {
  const bySlug = new Map();
  for (const [slug, name, description] of fallbackTypes) {
    bySlug.set(slug, {
      slug,
      name,
      description,
      body: null,
      identity: {
        aliases: [],
        parentSlug: null,
        productTypeSlugs: [],
        iconName: null,
      },
      aliases: [],
      parentSlug: null,
      sortOrder: 100,
      productTypeSlugs: [],
      iconName: null,
      buyingChecks: [],
      ecosystems: [],
      ...editorialBlock(null),
      relatedCategorySlugs: [],
      relatedBrandSlugs: [],
      relatedProductSlugs: [],
      relatedGuideSlugs: [],
      seo: { title: null, description: null },
      verificationStatus: null,
      editorialVerification: { status: null, lastVerifiedAt: null },
      lastVerifiedAt: null,
      sources: [],
      source: "taxonomy-seed",
      href: `/categories/${categorySlug}?type=${slug}`,
    });
  }
  for (const category of sanityCategories ?? []) {
    if (!category?.slug || !category?.title) continue;
    const existing = bySlug.get(category.slug);
    const verification = editorialVerification(category);
    const identity = {
      aliases: cleanStringList(category.aliases),
      parentSlug: firstText(category.parentSlug),
      productTypeSlugs: cleanSlugList(category.productTypeSlugs, category.slug),
      iconName: firstText(category.iconName),
    };
    bySlug.set(category.slug, {
      slug: category.slug,
      name: category.title,
      description: firstText(category.summary, existing?.description),
      body: category.body ?? null,
      identity,
      aliases: identity.aliases,
      parentSlug: identity.parentSlug,
      sortOrder: category.sortOrder ?? existing?.sortOrder ?? 100,
      productTypeSlugs: identity.productTypeSlugs,
      iconName: identity.iconName,
      buyingChecks: cleanStringList(category.buyingChecks),
      ecosystems: cleanStringList(category.ecosystems),
      ...editorialBlock(category),
      ...relatedSlugLists(
        category,
        ["relatedCategorySlugs", "relatedBrandSlugs", "relatedProductSlugs", "relatedGuideSlugs"],
        category.slug,
      ),
      seo: {
        title: firstText(category.seoTitle),
        description: firstText(category.seoDescription),
      },
      verificationStatus: verification.status,
      editorialVerification: verification,
      lastVerifiedAt: verification.lastVerifiedAt,
      sources: mergeSources(category.sources),
      source: "sanity",
      href: `/categories/${categorySlug}?type=${category.slug}`,
    });
  }
  return [...bySlug.values()].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
  );
}
