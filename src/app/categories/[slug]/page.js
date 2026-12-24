import { Suspense } from "react";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/site";
import ProductCard from "@/components/products/ProductCard";
import { listSanityProductProfiles } from "@/lib/directory/service";
import NoProductsYet from "@/components/products/NoProductsYet";
import CategoryFilters from "@/components/products/CategoryFilters";
import Reveal from "@/components/Reveal";
import {
  getCategories,
  getCategoryBySlug,
  getProductTypes,
  getPublishedProducts,
  getPublishedProductCount,
} from "@/lib/products/queries";
import { categoryImage } from "@/lib/categories/images";
import { SITE, IS_NAS_SITE } from "@/lib/site-config";
import { NAS_CATEGORY, NAS_SEED_PRODUCTS, NAS_EVIDENCE_LABEL } from "@/lib/nas/catalogue";

// Public pages are static with revalidation (ARCHITECTURE.md §4);
// on-demand revalidation on admin publish arrives in Phase 4.
export const revalidate = 86400;
export const dynamicParams = true;

const PAGE_SIZE = 12;
const VALID_SORTS = ["newest", "name-asc", "name-desc"];

/**
 * Pre-render the known category pages at build time. If Supabase is
 * not configured at build time, no params are returned and the pages
 * render on demand instead — the build must never fail for that.
 * @returns {Promise<Array<{ slug: string }>>}
 */
export async function generateStaticParams() {
  try {
    const categories = await getCategories();
    const slugs = new Set(categories.map((category) => category.slug));
    slugs.add(SITE.categorySlug);
    return [...slugs].map((slug) => ({ slug }));
  } catch {
    return [{ slug: SITE.categorySlug }];
  }
}

/**
 * Per-category metadata from the live category record.
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @returns {Promise<import("next").Metadata>}
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    if (slug !== SITE.categorySlug) return { title: "Category not found", robots: { index: false, follow: true } };
    const category = await getCategoryBySlug(slug).catch(() => null) ?? (IS_NAS_SITE ? NAS_CATEGORY : null);
    if (!category) return { title: "Category not found" };
    const description =
      category.description ||
      `Browse ${category.name} products on ${SITE.fullName} — compare specifications and check compatibility.`;
    return {
      title: category.name,
      description,
      alternates: {
        canonical: `/categories/${slug}`,
      },
      openGraph: {
        title: `${category.name} | TechBoto`,
        description,
        url: `/categories/${slug}`,
        type: "website",
        images: [DEFAULT_OG_IMAGE],
      },
    };
  } catch {
    return { title: "Categories" };
  }
}

/**
 * The filtered product listing — filters, sort, count, grid and
 * pagination. Reads `searchParams`, so it must live behind a Suspense
 * boundary: the page shell above prerenders statically, and this part
 * streams in at request time. Reading searchParams in the page itself
 * would force the whole page dynamic (and 500 on an on-demand static
 * render).
 * @param {object} props
 * @param {import("@/lib/products/queries").Category} props.category
 * @param {Promise<{ type?: string, sort?: string, page?: string }>} props.searchParams
 * @returns {Promise<import("react").ReactElement>}
 */
async function CategoryProducts({ category, searchParams }) {
  const search = await searchParams;
  const typeSlug = typeof search.type === "string" ? search.type : "";
  const sortRaw = typeof search.sort === "string" ? search.sort : "newest";
  const sort = VALID_SORTS.includes(sortRaw) ? sortRaw : "newest";
  const pageRaw = parseInt(
    typeof search.page === "string" ? search.page : "1",
    10,
  );
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const basePath = `/categories/${category.slug}`;

  let productTypes = [];
  try {
    productTypes = await getProductTypes(category.id);
  } catch {
    productTypes = [];
  }
  if (IS_NAS_SITE && productTypes.length === 0) {
    productTypes = SITE.types.map(([slug, name, description], index) => ({
      id: slug, slug, name, description, category_id: SITE.categorySlug, sort_order: index,
    }));
  }

  const activeType =
    productTypes.find((type) => type.slug === typeSlug) || null;

  let products = [];
  let total = 0;
  let productsError = false;
  try {
    if (IS_NAS_SITE) {
      const catalogueProducts = await getPublishedProducts({
        categoryId: category.id,
        productTypeId: activeType && activeType.id !== activeType.slug ? activeType.id : undefined,
        sort,
        limit: 1000,
        offset: 0,
      }).catch(() => []);
      const bySlug = new Map(catalogueProducts.map((product) => [product.slug, product]));
      for (const seed of NAS_SEED_PRODUCTS) {
        if (!bySlug.has(seed.slug)) bySlug.set(seed.slug, seed);
      }
      let merged = [...bySlug.values()];
      if (activeType) {
        merged = merged.filter((product) =>
          product.productTypeSlug === activeType.slug ||
          product.product_type_id === activeType.id ||
          product.product_type_id === activeType.slug);
      }
      merged.sort((a, b) => sort === "name-desc"
        ? b.name.localeCompare(a.name)
        : a.name.localeCompare(b.name));
      total = merged.length;
      products = merged.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    } else {
      [products, total] = await Promise.all([
        getPublishedProducts({
          categoryId: category.id,
          productTypeId: activeType ? activeType.id : undefined,
          sort,
          limit: PAGE_SIZE,
          offset: (page - 1) * PAGE_SIZE,
        }),
        getPublishedProductCount({
          categoryId: category.id,
          productTypeId: activeType ? activeType.id : undefined,
        }),
      ]);
    }
  } catch {
    products = [];
    total = 0;
    productsError = true;
  }
  const cardProfiles = await listSanityProductProfiles({
    slugs: products.map((product) => product.slug),
  }).catch(() => []);
  const profileBySlug = new Map(cardProfiles.map((profile) => [profile.slug, profile]));
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const buildPageHref = (targetPage) => {
    const query = new URLSearchParams();
    if (activeType) query.set("type", activeType.slug);
    if (sort !== "newest") query.set("sort", sort);
    if (targetPage > 1) query.set("page", String(targetPage));
    const queryString = query.toString();
    return queryString ? `${basePath}?${queryString}` : basePath;
  };

  // ItemList only when products exist; with none listed yet there is
  // nothing truthful to enumerate.
  const itemListJsonLd =
    products.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: products.map((product, i) => ({
            "@type": "ListItem",
            position: (page - 1) * PAGE_SIZE + i + 1,
            name: product.name,
            url: `${SITE_URL}/products/${product.slug}`,
          })),
        }
      : null;

  // A failed catalogue load is never shown as an empty category:
  // the error state says the catalogue could not be loaded. Only a
  // successful load with zero products shows NoProductsYet.
  if (productsError) {
    return (
      <>
        <div className="mt-8">
          <CategoryFilters
            productTypes={productTypes}
            activeType={activeType ? activeType.slug : ""}
            sort={sort}
            basePath={basePath}
          />
        </div>
        <div className="mt-8">
          <EmptyState
            title="Products in this category are unavailable right now"
            description="The product catalogue could not be loaded. Please try again in a moment."
          />
        </div>
      </>
    );
  }

  return (
    <>
      {itemListJsonLd ? <JsonLd data={itemListJsonLd} /> : null}
      <div className="mt-8">
        <CategoryFilters
          productTypes={productTypes}
          activeType={activeType ? activeType.slug : ""}
          sort={sort}
          basePath={basePath}
        />
      </div>

      <p className="mt-6 border-t border-line pt-5 text-sm text-muted" aria-live="polite">
        {total === 0
          ? "No products listed in this category yet."
          : `${total} product${total === 1 ? "" : "s"} in this category${
              activeType ? ` — ${activeType.name}` : ""
            }${IS_NAS_SITE ? ` — ${NAS_EVIDENCE_LABEL}` : ""}.`}
      </p>

      <div className="mt-4">
        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {products.map((product, index) => (
              <Reveal
                key={product.id}
                delay={Math.min(index * 70, 350)}
                className="h-full"
              >
                <ProductCard product={product} profile={profileBySlug.get(product.slug) ?? product.profile ?? null} />
              </Reveal>
            ))}
          </div>
        ) : (
          <NoProductsYet categoryName={category.name} />
        )}
      </div>

      <div className="mt-8">
        <Pagination
          page={page}
          totalPages={totalPages}
          buildHref={buildPageHref}
        />
      </div>
    </>
  );
}

/**
 * Category page — smart-home description
 * in the static shell, with the filtered product listing streamed in
 * behind Suspense. With no published products yet the grid is an
 * honest empty state, never placeholder products.
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @param {Promise<{ type?: string, sort?: string, page?: string }>} props.searchParams
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params;

  let category = null;
  let loadError = false;
  if (slug !== SITE.categorySlug) notFound();
  try {
    category = await getCategoryBySlug(slug).catch(() => null) ?? (IS_NAS_SITE ? NAS_CATEGORY : null);
  } catch {
    loadError = true;
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Categories", href: "/categories" },
          ]}
        />
        <div className="mt-8">
          <EmptyState
            title="This category is unavailable right now"
            description="The product catalogue could not be loaded. Please try again in a moment."
          />
        </div>
      </div>
    );
  }
  if (!category) notFound();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: "Categories",
        item: `${SITE_URL}/categories`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: category.name,
        item: `${SITE_URL}/categories/${slug}`,
      },
    ],
  };

  const thumbnail = categoryImage(category.slug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <JsonLd data={breadcrumbJsonLd} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Categories", href: "/categories" },
          { label: category.name },
        ]}
      />

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <p className="eyebrow">{SITE.fullName}</p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">{category.name}</h1>
          {category.description ? (
            <p className="mt-3 max-w-2xl leading-relaxed text-muted">{category.description}</p>
          ) : null}
        </div>
        {thumbnail ? (
          <div className="overflow-hidden rounded-xl border border-line shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumbnail.src}
              alt={thumbnail.alt}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        ) : null}
      </div>

      <Suspense
        fallback={
          <div className="mt-8 rounded-xl border border-dashed border-line bg-surface px-6 py-10 text-center">
            <p className="text-sm text-muted">Loading products…</p>
          </div>
        }
      >
        <CategoryProducts category={category} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
