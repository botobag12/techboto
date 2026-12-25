"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/site-config";
import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
import BrandLogo from "@/components/products/BrandLogo";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import ListingFilterBar from "@/components/directory/ListingFilterBar";
import BasicListingCards from "@/components/directory/BasicListingCards";
import {
  buildListingHref,
  parseListingFilters,
} from "@/lib/directory/listing-filters";
import { countNoun } from "@/lib/utils/plural";

/**
 * Client browser for the /products and /brands listings.
 *
 * The server renders the default first page into the ISR shell
 * (meaningful content and internal links for SEO, identical cards
 * and copy), and this component takes over filter, sort and
 * pagination changes: it reads the shareable URL filters, pages
 * through the daily-cached /api/listings/* endpoint, and keeps the
 * URL in sync with history.pushState so filtered views stay
 * shareable and Back/Forward work. A shared filtered link therefore
 * shows the default page only until the first API response lands.
 * Stale responses can never overwrite a newer navigation
 * (AbortController + request sequencing), and a failed load keeps
 * the previous results with an honest retry instead of blanking
 * the listing.
 */
export default function ListingBrowser({
  kind,
  basePath,
  initialResult,
  brandOptions = [],
  typeOptions = [],
  searchLabel,
  filterFlags = {},
  statusNoun,
  emptyTitle,
  emptyDescription,
  basicHeading,
  basicDescription,
  unavailable,
  unavailableText,
}) {
  const parseOptions = {
    typeSlugs: typeOptions.map(([slug]) => slug),
    brandSlugs: brandOptions.map(([slug]) => slug),
  };
  const defaultFilters = parseListingFilters({}, parseOptions);
  const [filters, setFilters] = useState(defaultFilters);
  const [result, setResult] = useState(initialResult);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const requestRef = useRef(0);
  const abortRef = useRef(null);
  // Session cache of API pages already seen, so Clear, Back and
  // revisiting a filter restore instantly instead of lagging
  // seconds behind the URL while the API responds.
  const cacheRef = useRef(new Map());

  const load = useCallback(
    async (nextFilters) => {
      const href = buildListingHref(basePath, nextFilters);
      setFilters(nextFilters);
      if (href === basePath) {
        // Clean URL: the server-rendered default page is already
        // the answer, no API round trip needed.
        requestRef.current += 1;
        abortRef.current?.abort();
        setResult(initialResult);
        setLoading(false);
        setError(null);
        return;
      }
      const cached = cacheRef.current.get(href);
      if (cached) {
        requestRef.current += 1;
        abortRef.current?.abort();
        setResult(cached);
        setLoading(false);
        setError(null);
        return;
      }
      const requestId = requestRef.current + 1;
      requestRef.current = requestId;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      setError(null);
      try {
        const query = href.slice(basePath.length);
        const response = await fetch(`/api/listings/${kind}${query}`, {
          signal: controller.signal,
        });
        const payload = await response.json();
        if (requestRef.current !== requestId) return;
        if (!payload.ok) throw new Error(payload.error || "Load failed");
        const nextResult = {
          items: payload.items,
          total: payload.total,
          page: payload.page,
          totalPages: payload.totalPages,
        };
        cacheRef.current.set(href, nextResult);
        setResult(nextResult);
        // The API clamps page to range; keep the URL honest.
        if (payload.page !== nextFilters.page) {
          const clamped = { ...nextFilters, page: payload.page };
          setFilters(clamped);
          window.history.replaceState(
            null,
            "",
            buildListingHref(basePath, clamped),
          );
        }
      } catch (loadError) {
        if (controller.signal.aborted || requestRef.current !== requestId) {
          return;
        }
        setError("These listings could not be loaded. Please try again.");
      } finally {
        if (requestRef.current === requestId) setLoading(false);
      }
    },
    [basePath, initialResult, kind],
  );

  const navigate = useCallback(
    (nextFilters, { replace = false } = {}) => {
      const href = buildListingHref(basePath, nextFilters);
      if (replace) window.history.replaceState(null, "", href);
      else window.history.pushState(null, "", href);
      load(nextFilters);
    },
    [basePath, load],
  );

  // Shared filtered link on first load, plus Back/Forward.
  useEffect(() => {
    const fromUrl = () => {
      const params = Object.fromEntries(
        new URLSearchParams(window.location.search),
      );
      load(parseListingFilters(params, parseOptions));
    };
    if (window.location.search) fromUrl();
    window.addEventListener("popstate", fromUrl);
    return () => window.removeEventListener("popstate", fromUrl);
    // parseOptions is derived from stable server props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  function handleSubmit(event) {
    event.preventDefault();
    const params = Object.fromEntries(new FormData(event.currentTarget));
    navigate(parseListingFilters(params, parseOptions));
  }

  // Clear and pagination links keep their real hrefs (shareable,
  // middle-clickable); a plain click is handled on the link itself
  // — a wrapper-div handler runs after Next Link has already
  // started its own navigation, which left the Aqara filter on
  // screen after Clear changed the URL to the clean listing.
  function plainClick(event) {
    return (
      !event.defaultPrevented &&
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
    );
  }

  function handleClear(event) {
    if (!plainClick(event)) return;
    event.preventDefault();
    navigate(defaultFilters);
  }

  function handlePageNavigate(page, event) {
    if (!plainClick(event)) return;
    event.preventDefault();
    navigate({ ...filters, page });
  }

  const detailedShown = result.items.filter((r) => r.kind === "detailed");
  const basicShown = result.items
    .filter((r) => r.kind === "basic")
    .map((r) => r.listing);
  const showUnavailable = unavailable && !result.total && !loading;

  return (
    <div aria-busy={loading}>
      <div>
        <ListingFilterBar
          key={JSON.stringify(filters)}
          action={basePath}
          filters={filters}
          searchLabel={searchLabel}
          brandOptions={brandOptions.length ? brandOptions : undefined}
          typeOptions={typeOptions.length ? typeOptions : undefined}
          onSubmit={handleSubmit}
          onClear={handleClear}
          {...filterFlags}
        />
      </div>
      <p className="mt-6 border-t border-line pt-5 text-sm text-muted" role="status">
        {showUnavailable
          ? unavailableText
          : `${countNoun(result.total, `${SITE.name.toLowerCase()} ${statusNoun.toLowerCase()}`)} match — page ${result.page} of ${result.totalPages}.${loading ? " Loading…" : ""}`}
      </p>
      {error ? (
        <p className="mt-4 text-sm text-muted" role="alert">
          {error}{" "}
          <button
            type="button"
            className="font-medium text-brand"
            onClick={() => load(filters)}
          >
            Retry
          </button>
        </p>
      ) : null}
      {detailedShown.length ? (
        <div className={`mt-4 grid grid-cols-2 gap-4 transition-opacity lg:grid-cols-4 ${loading ? "pointer-events-none opacity-50" : ""}`}>
          {kind === "products"
            ? detailedShown.map((row) => (
                <ProductCard
                  key={row.slug}
                  product={
                    row.product ?? {
                      id: `sanity-${row.slug}`,
                      slug: row.slug,
                      name: row.name,
                      model: row.profile?.modelNumber ?? null,
                      tagline: row.profile?.summary ?? null,
                      brands: row.brandName
                        ? { name: row.brandName, slug: row.brandSlug }
                        : null,
                      verification_status:
                        row.profile?.verificationStatus ?? null,
                    }
                  }
                  profile={row.profile}
                  brandName={row.brandName || null}
                />
              ))
            : detailedShown.map((row) => (
                <Link
                  key={row.brand.id}
                  href={`/brands/${row.brand.slug}`}
                  className="rounded-xl border border-line bg-white p-5 shadow-sm transition hover:border-brand hover:shadow-md"
                >
                  <BrandLogo brand={row.brand} />
                  <p className="eyebrow mt-4">{SITE.name} brand</p>
                  <h2 className="mt-1 text-lg font-bold">{row.brand.name}</h2>
                  <p className="mt-2 line-clamp-3 text-sm text-muted">
                    {row.brand.description ||
                      "Smart home brand profile and verified products."}
                  </p>
                  <p className="mt-4 text-sm font-medium text-brand">
                    {`${countNoun(row.productCount, "product")} →`}
                  </p>
                </Link>
              ))}
        </div>
      ) : null}
      <BasicListingCards
        listings={basicShown}
        heading={basicHeading}
        description={basicDescription}
      />
      {!result.items.length && !showUnavailable && !loading ? (
        <div className="mt-8">
          <EmptyState title={emptyTitle} description={emptyDescription} />
          <p className="mt-4 text-sm">
            <Link
              className="font-medium text-brand"
              href={basePath}
              onClick={(event) => {
                event.preventDefault();
                navigate(defaultFilters);
              }}
            >
              Clear all filters →
            </Link>
          </p>
        </div>
      ) : null}
      <div className="mt-10">
        <Pagination
          page={result.page}
          totalPages={result.totalPages}
          buildHref={(page) => buildListingHref(basePath, filters, { page })}
          onNavigate={handlePageNavigate}
        />
      </div>
    </div>
  );
}
