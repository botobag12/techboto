"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ProductThumb from "@/components/products/ProductThumb";
import CompatibilityModal from "@/components/compatibility/CompatibilityModal";
import CompatibilityResult from "@/components/compatibility/CompatibilityResult";
import SelectedProductShowcase from "@/components/compatibility/SelectedProductShowcase";
import DeviceSpecFields from "@/components/compatibility/DeviceSpecFields";
import EmptyState from "@/components/ui/EmptyState";
import {
  closeModalState,
  decodeCompatibilityProductIndex,
  fetchWithTimeout,
  pickProductState,
  searchCompatibilityIndex,
} from "@/lib/compatibility/picker";
import {
  profileSpecsToDeviceSpecs,
  profileSummary,
  profilesForCategory,
} from "@/lib/compatibility/device-profiles";
import {
  getSiteWorkflow,
  missingSiteCompatibilityAnswers,
} from "@/lib/compatibility/site-workflow";
import { SITE } from "@/lib/site-config";
import { countNoun } from "@/lib/utils/plural";
import {
  buildCompatibilityHref,
  parseCompatibilitySearchParams,
} from "@/lib/compatibility/share";

/**
 * CompatibilityChecker — the /compatibility page (Phase 6).
 *
 * 1. Pick a product from the published catalogue (filterable by
 *    category). Clicking a product opens the compatibility modal
 *    for it right away — the device picker appears in a pop-up
 *    where the user clicked, never just a "Selected" label that
 *    leaves them to scroll. 2. Answer the questions for that
 *    product's category — in the modal, or inline below if the
 *    modal was closed (closing it scrolls the view to the inline
 *    questions). The form is driven by the workflow, so the
 *    checker only asks for information the rules need. 3. Run the
 *    check: the Route Handler loads the product's verified specs
 *    and the active rules and evaluates them with the deterministic
 *    engine. 4. Read the per-feature results and the overall
 *    verdict — the view moves to the result on its own, in the
 *    modal and inline. A share link reproduces the same check for
 *    anyone. One product at a time; there is no multi-product
 *    checking anywhere in this flow.
 *
 * No personal data is stored: the answers live in the browser
 * and in the share link only. A question left blank (or answered
 * "I don't know") leaves that feature Unknown — never guessed.
 * @param {object} props
 * @param {Array<{ id: string, name: string, slug: string }>} props.categories
 * @param {boolean} props.rulesExist Whether any active rules exist.
 * @param {Array<import("@/lib/compatibility/device-profiles").DeviceProfile>} [props.deviceProfiles]
 *   Saved devices offered in step 2, filtered to the selected
 *   product's category.
 * @param {Array<object>} [props.initialProducts] First picker page
 *   server-rendered in the daily shell.
 * @param {number} [props.initialTotalProducts]
 * @param {string[]} [props.initialTypeOptions]
 * @returns {import("react").ReactElement}
 */
export default function CompatibilityChecker({
  categories,
  rulesExist,
  deviceProfiles = [],
  initialProducts = [],
  initialTotalProducts = 0,
  initialTypeOptions = [],
}) {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState(initialProducts);
  const [totalProducts, setTotalProducts] = useState(initialTotalProducts);
  const [typeOptions, setTypeOptions] = useState(initialTypeOptions);
  const [hasMoreProducts, setHasMoreProducts] = useState(
    initialTotalProducts > initialProducts.length,
  );
  const [loadingProducts, setLoadingProducts] = useState(initialProducts.length === 0);
  const [indexProducts, setIndexProducts] = useState(null);
  const [visibleLimit, setVisibleLimit] = useState(48);
  const fallbackCacheRef = useRef(new Map());
  const [loadingMoreProducts, setLoadingMoreProducts] = useState(false);
  const [productListError, setProductListError] = useState(null);
  const [indexError, setIndexError] = useState(null);
  const [productListRetry, setProductListRetry] = useState(0);
  const productRequestRef = useRef(0);
  // One product at a time: which product is selected, and whether
  // the modal is open for it. Clicking a product selects it AND
  // opens the modal right away (see pickProduct) — the button never
  // just flips to "Selected" and leaves the user to scroll.
  const [picker, setPicker] = useState({
    selectedSlug: null,
    modalOpen: false,
  });
  const selectedSlug = picker.selectedSlug;
  const [deviceSpecs, setDeviceSpecs] = useState({});
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState(null);
  // Specifications for the selected-product panel, loaded from
  // /api/products/[slug]/specifications when the selection
  // changes. The photo needs no fetch — the picker product view
  // already carries the full primary-image URL. The slug is stored
  // with the data so the render below can tell stale specs (for
  // the previous product) from current ones without setting state
  // inside the fetch effect.
  const [specsState, setSpecsState] = useState({
    slug: null,
    status: "idle",
    definitions: [],
    values: {},
  });
  const autoRan = useRef(false);
  // Set when the visitor picks a product themselves, so a slow
  // share-link product fetch can never overwrite their choice.
  const userPickedRef = useRef(false);
  // The selected-product panel and step 3 (the inline result):
  // the view travels to them on its own, so the user never has to
  // drag or scroll anywhere in this flow. Closing the device modal
  // scrolls to the panel, which sits directly above the inline
  // questions, so the photo and specifications are what the user
  // sees first.
  const showcaseRef = useRef(null);
  const resultRef = useRef(null);

  // Keep the selected product object itself, not just its slug:
  // it must stay available for the showcase, questions, modal and
  // check even when the current search page does not contain it.
  const [selectedProduct, setSelectedProduct] = useState(null);
  const selectedCategory = useMemo(
    () =>
      categories.find(
        (category) => category.id === selectedProduct?.category_id,
      ) ?? null,
    [categories, selectedProduct],
  );
  const workflow = useMemo(
    () => (selectedProduct ? getSiteWorkflow(selectedProduct.productTypeSlug) : null),
    [selectedProduct],
  );
  // Saved devices that can host this product: laptops only make
  // sense for computer-accessories products. For every other
  // category the picker falls back to manual entry.
  const matchingProfiles = useMemo(
    () =>
      selectedCategory
        ? profilesForCategory(deviceProfiles, selectedCategory.id)
        : [],
    [deviceProfiles, selectedCategory],
  );
  const selectedProfile = useMemo(
    () =>
      matchingProfiles.find((item) => item.id === selectedProfileId) ?? null,
    [matchingProfiles, selectedProfileId],
  );

  const localResult = useMemo(
    () =>
      indexProducts
        ? searchCompatibilityIndex(indexProducts, {
            q: search,
            type: categoryFilter,
            limit: visibleLimit,
            offset: 0,
          })
        : null,
    [indexProducts, search, categoryFilter, visibleLimit],
  );
  const visibleProducts = localResult?.products ?? products;
  const displayTotalProducts = localResult?.total ?? totalProducts;
  const displayHasMoreProducts = localResult?.hasMore ?? hasMoreProducts;

  // Prefetch the compact all-product index once. The first 48 cards
  // are already server-rendered; after this lands, every keystroke,
  // type change and show-more is local and immediate. HTTP caching
  // makes repeat visits avoid the network entirely for a day.
  useEffect(() => {
    const controller = new AbortController();
    fetchWithTimeout("/api/compatibility/products?view=index", {
      signal: controller.signal,
      cache: "force-cache",
    })
      .then((response) => response.json())
      .then((payload) => {
        if (!payload.ok) throw new Error(payload.error || "index failed");
        setIndexProducts(decodeCompatibilityProductIndex(payload));
        setTypeOptions(payload.typeOptions ?? []);
        setLoadingProducts(false);
        setProductListError(null);
        setIndexError(null);
      })
      .catch((fetchError) => {
        if (fetchError?.name === "AbortError") return;
        setIndexError(
          fetchError?.name === "TimeoutError"
            ? "Product search timed out. Your selected product and answers are safe — try again."
            : "Product search could not be loaded. Your selected product and answers are safe — try again.",
        );
        if (initialProducts.length === 0) setLoadingProducts(false);
      });
    return () => controller.abort();
  }, [productListRetry, initialProducts.length]);

  // Fallback only while the local index is unavailable. No debounce:
  // an exact search starts immediately, identical queries are reused
  // from memory, and stale responses cannot overwrite newer input.
  useEffect(() => {
    if (indexProducts) return;
    const cleanInitial =
      !search.trim() && categoryFilter === "all" && initialProducts.length > 0;
    if (cleanInitial && productListRetry === 0) return;
    const cacheKey = `${search.trim().toLowerCase()}\u0000${categoryFilter}`;
    const cached = fallbackCacheRef.current.get(cacheKey);
    if (cached) {
      setProducts(cached.products);
      setTotalProducts(cached.total);
      setTypeOptions(cached.typeOptions);
      setHasMoreProducts(cached.hasMore);
      setLoadingProducts(false);
      setProductListError(null);
      return;
    }
    const requestId = ++productRequestRef.current;
    const controller = new AbortController();
    setLoadingProducts(true);
    setProductListError(null);
    const params = new URLSearchParams({
      q: search.trim(),
      type: categoryFilter,
      limit: "48",
      offset: "0",
    });
    fetchWithTimeout(`/api/compatibility/products?${params}`, {
      signal: controller.signal,
    })
      .then((response) => response.json())
      .then((payload) => {
        if (!payload.ok) throw new Error(payload.error || "load failed");
        const result = {
          products: payload.products ?? [],
          total: payload.total ?? 0,
          typeOptions: payload.typeOptions ?? [],
          hasMore: payload.hasMore === true,
        };
        fallbackCacheRef.current.set(cacheKey, result);
        if (requestId !== productRequestRef.current) return;
        setProducts(result.products);
        setTotalProducts(result.total);
        setTypeOptions(result.typeOptions);
        setHasMoreProducts(result.hasMore);
      })
      .catch((fetchError) => {
        if (fetchError?.name === "AbortError") return;
        if (requestId !== productRequestRef.current) return;
        setProductListError(
          fetchError?.name === "TimeoutError"
            ? "Products timed out. Your selected product and answers are safe — try again."
            : "Products could not be loaded. Your selected product and answers are safe — try again.",
        );
      })
      .finally(() => {
        if (requestId === productRequestRef.current) {
          setLoadingProducts(false);
        }
      });
    return () => controller.abort();
  }, [search, categoryFilter, productListRetry, indexProducts, initialProducts.length]);

  /** Load and append the next picker page. */
  async function showMoreProducts() {
    if (indexProducts) {
      setVisibleLimit((limit) => limit + 48);
      return;
    }
    if (loadingMoreProducts || !hasMoreProducts) return;
    const requestId = ++productRequestRef.current;
    setLoadingMoreProducts(true);
    setProductListError(null);
    try {
      const params = new URLSearchParams({
        q: search.trim(),
        type: categoryFilter,
        limit: "48",
        offset: String(products.length),
      });
      const response = await fetchWithTimeout(`/api/compatibility/products?${params}`);
      const payload = await response.json();
      if (requestId !== productRequestRef.current) return;
      if (!payload.ok) throw new Error(payload.error || "load failed");
      setProducts((current) => {
        const seen = new Set(current.map((product) => product.slug));
        return [
          ...current,
          ...(payload.products ?? []).filter((product) => !seen.has(product.slug)),
        ];
      });
      setTotalProducts(payload.total ?? totalProducts);
      setTypeOptions(payload.typeOptions ?? typeOptions);
      setHasMoreProducts(payload.hasMore === true);
    } catch (fetchError) {
      if (requestId === productRequestRef.current) {
        setProductListError(
          fetchError?.name === "TimeoutError"
            ? "More products timed out. Your selected product and answers are safe — try again."
            : "More products could not be loaded. Your selected product and answers are safe — try again.",
        );
      }
    } finally {
      setLoadingMoreProducts(false);
    }
  }

  /**
   * Run the check for the current product and answers.
   * @param {Record<string, unknown>} specs Device specs to check.
   * @param {object|null} [product] Product to check; defaults to
   *   the selected product. The share-link loader passes its
   *   fetched product explicitly because state has not updated yet.
   * @returns {Promise<void>}
   */
  async function runCheck(specs, product = selectedProduct) {
    if (!product) return;
    setChecking(true);
    setError(null);
    try {
      const response = await fetch("/api/compatibility/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          deviceSpecs: specs,
        }),
      });
      const payload = await response.json();
      if (!payload.ok) {
        setError(payload.error ?? "The check could not be run.");
        setResult(null);
        return;
      }
      setResult(payload.result);
    } catch {
      setError("The check could not be run. Please try again.");
      setResult(null);
    } finally {
      setChecking(false);
    }
  }

  // Share link (?product=…&answers): the page shell is static, so
  // the parameters are read here in the browser. That one product
  // is fetched by slug from the cached picker API, the answers are
  // validated against its workflow (a stale or tampered link
  // degrades to Unknown, never a wrong verdict), the product is
  // pre-selected with the modal closed, and a link carrying
  // answers runs the check once — exactly as the server-rendered
  // version behaved. An unknown slug or a failed fetch simply
  // leaves the normal picker, as before.
  useEffect(() => {
    if (autoRan.current) return;
    autoRan.current = true;
    const params = new URLSearchParams(window.location.search);
    const { productSlug } = parseCompatibilitySearchParams(params, null);
    if (!productSlug) return;
    const controller = new AbortController();
    fetchWithTimeout(
      `/api/compatibility/products?slug=${encodeURIComponent(productSlug)}`,
      { signal: controller.signal },
    )
      .then((response) => response.json())
      .then((payload) => {
        if (!payload.ok || !payload.product) return;
        if (userPickedRef.current) return;
        const product = payload.product;
        const workflow = getSiteWorkflow(product.productTypeSlug);
        const { deviceSpecs: sharedSpecs } =
          parseCompatibilitySearchParams(params, workflow);
        setSelectedProduct(product);
        setPicker({ selectedSlug: product.slug, modalOpen: false });
        setDeviceSpecs(sharedSpecs);
        if (Object.keys(sharedSpecs).length > 0) {
          runCheck(sharedSpecs, product);
        }
      })
      .catch(() => {
        // Aborted or unreachable: leave the normal picker.
      });
    return () => controller.abort();
    // Only on mount: the inputs are the shared link's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When a check completes, the view moves to the result on its
  // own — the user never scrolls to find it. This also runs for a
  // share link that auto-ran a check on load.
  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [result]);

  // Load the selected product's specifications for the panel above
  // the questions. A slow or failed load never blocks the check —
  // the panel shows a loading line, then the honest "unavailable"
  // copy. The cancelled flag drops a late response when the user
  // has already picked another product. State is only set in the
  // fetch callbacks, never synchronously in the effect body; the
  // render below treats data for another slug as still loading.
  useEffect(() => {
    if (!selectedProduct) return;
    const slug = selectedProduct.slug;
    let cancelled = false;
    fetch(`/api/products/${encodeURIComponent(slug)}/specifications`)
      .then((response) => response.json())
      .then((payload) => {
        if (cancelled) return;
        if (payload.ok) {
          setSpecsState({
            slug,
            status: "ready",
            definitions: payload.definitions ?? [],
            values: payload.values ?? {},
          });
        } else {
          setSpecsState({
            slug,
            status: "error",
            definitions: [],
            values: {},
          });
        }
      })
      .catch(() => {
        if (cancelled) return;
        setSpecsState({
          slug,
          status: "error",
          definitions: [],
          values: {},
        });
      });
    return () => {
      cancelled = true;
    };
  }, [selectedProduct]);

  // The slim index omits summaries. Fetch the selected Sanity
  // summary in the background; modal/questions render immediately
  // from the index row and never wait for this request.
  useEffect(() => {
    if (!selectedProduct || selectedProduct.source !== "sanity" || selectedProduct.summary) return;
    const slug = selectedProduct.slug;
    const controller = new AbortController();
    fetchWithTimeout(`/api/compatibility/products?slug=${encodeURIComponent(slug)}`, {
      signal: controller.signal,
      cache: "force-cache",
    })
      .then((response) => response.json())
      .then((payload) => {
        if (!payload.ok || !payload.product?.summary) return;
        setSelectedProduct((current) =>
          current?.slug === slug
            ? { ...current, summary: payload.product.summary }
            : current,
        );
      })
      .catch(() => {});
    return () => controller.abort();
  }, [selectedProduct]);

  /** Retry picker data without touching selection or answers. */
  function retryProductList() {
    fallbackCacheRef.current.clear();
    setProductListError(null);
    setIndexError(null);
    if (!indexProducts && visibleProducts.length === 0) setLoadingProducts(true);
    setProductListRetry((count) => count + 1);
  }

  /**
   * Select a product to check AND open the modal for it right
   * away, keeping the answers the new product's category also
   * asks for. The modal is the first thing the user sees — the
   * device questions are in it, not somewhere down the page.
   * @param {{ slug: string, category_id: string }} product
   * @returns {void}
   */
  function pickProduct(product) {
    userPickedRef.current = true;
    setSelectedProduct(product);
    setPicker((current) => pickProductState(current, product));
    setResult(null);
    setError(null);
    setSelectedProfileId(null);
    // Keep answers that the new product's category also asks
    // for; drop the rest.
    const nextWorkflow = getSiteWorkflow(product.productTypeSlug);
    const kept = {};
    if (nextWorkflow) {
      for (const field of nextWorkflow.fields) {
        if (deviceSpecs[field.key] !== undefined) {
          kept[field.key] = deviceSpecs[field.key];
        }
      }
    }
    setDeviceSpecs(kept);
  }

  /**
   * Close the modal. The selection stays, and the view travels
   * quickly to the selected-product panel above the inline
   * questions, so the user sees the product and its
   * specifications first and can carry on below without
   * scrolling — the fallback when the pop-up is not what they
   * want. Stable on purpose: the modal's dialog effect depends
   * on this callback.
   * @returns {void}
   */
  const closeModal = useCallback(() => {
    setPicker((current) => closeModalState(current));
    if (showcaseRef.current) {
      showcaseRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  /**
   * Set one device answer; an empty value removes the answer so
   * the feature reports Unknown rather than a guess.
   * @param {string} key
   * @param {unknown} value
   * @returns {void}
   */
  function setFieldValue(key, value) {
    setResult(null);
    setError(null);
    setDeviceSpecs((current) => {
      const next = { ...current };
      if (value === undefined || value === null || value === "") {
        delete next[key];
      } else {
        next[key] = value;
      }
      return next;
    });
  }

  /**
   * Use a saved device: fill the answers from its specs. The user
   * can still change any value before running the check.
   * @param {import("@/lib/compatibility/device-profiles").DeviceProfile} profile
   * @returns {void}
   */
  function chooseProfile(profile) {
    setSelectedProfileId(profile.id);
    setDeviceSpecs(profileSpecsToDeviceSpecs(profile, workflow));
    setResult(null);
    setError(null);
  }

  /**
   * Enter the device details by hand, clearing any profile's
   * answers.
   * @returns {void}
   */
  function chooseManual() {
    setSelectedProfileId(null);
    setDeviceSpecs({});
    setResult(null);
    setError(null);
  }

  /**
   * Copy the share link for the current product and answers.
   * @returns {Promise<void>}
   */
  async function copyShareLink() {
    if (!selectedProduct) return;
    const href = buildCompatibilityHref(selectedProduct.slug, deviceSpecs);
    const url = `${window.location.origin}${href}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  const missingAnswers = workflow
    ? missingSiteCompatibilityAnswers(workflow, deviceSpecs)
    : [];
  const shareHref = selectedProduct
    ? buildCompatibilityHref(selectedProduct.slug, deviceSpecs)
    : "/compatibility";

  return (
    <div>
      {!rulesExist ? (
        <div className="rounded-lg border border-line bg-surface px-4 py-3 text-sm text-muted">
          Compatibility rules have not been published yet, so checks
          come back Unknown for now. The first rule set is ready to
          load — once it is in the database, this page checks
          products against it.
        </div>
      ) : null}

      {/* Step 1 — pick a product */}
      <section aria-labelledby="pick-product" className="mt-8">
        <h2 id="pick-product" className="text-xl font-semibold text-ink">
          1. Pick a product
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setVisibleLimit(48); }}
            placeholder={SITE.key === "nas-storage" ? "Search NAS products or brands…" : "Search 1,534 products or brands…"} aria-label="Search products"
            className="w-full max-w-md rounded-md border border-line bg-white px-3 py-2 text-sm text-ink" />
          <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setVisibleLimit(48); }}
            aria-label="Filter by product type" className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink">
            <option value="all">All product types</option>
            {typeOptions.map((type) => <option key={type} value={type}>{type.replace(/-/g, " ")}</option>)}
          </select>
          <span className="text-sm text-muted" role="status">{loadingProducts && !indexProducts ? "Loading products…" : countNoun(displayTotalProducts, "product")}</span>
        </div>

        {(productListError || indexError) && visibleProducts.length === 0 && !loadingProducts ? (
          <div className="mt-4">
            <EmptyState
              title="Products could not be loaded"
              description={productListError || indexError}
            />
            <button type="button" onClick={retryProductList}
              className="mt-4 rounded-md border border-line bg-white px-4 py-2 text-sm font-medium text-ink">
              Try again
            </button>
          </div>
        ) : visibleProducts.length === 0 && !loadingProducts ? (
          <div className="mt-4">
            <EmptyState
              title="No products match"
              description="Try a different search or product type."
            />
          </div>
        ) : (
          <>
          <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {visibleProducts.map((product) => {
              const isSelected = product.slug === selectedSlug;
              return (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => pickProduct(product)}
                    aria-pressed={isSelected}
                    className={`flex w-full flex-col items-start gap-3 rounded-xl border p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md sm:flex-row ${
                      isSelected
                        ? "border-brand bg-brand-soft ring-2 ring-brand"
                        : "border-brand/20 bg-surface"
                    }`}
                  >
                    <ProductThumb image={product.image} name={product.name} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink">
                        {product.name}
                      </span>
                      {isSelected ? (
                        <span className="mt-1 inline-block w-fit rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand">
                          Selected
                        </span>
                      ) : null}
                      <span className="mt-1 block text-sm capitalize text-muted">
                        {[product.brandName, (product.productTypeSlug ?? "").replace(/-/g, " ")]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                      <span className="mt-2 block text-sm font-medium text-brand">
                        Check compatibility
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {productListError || indexError ? (
            <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 text-sm text-status-incompatible">
              <span>{productListError || indexError}</span>
              <button type="button" onClick={retryProductList}
                className="rounded-md border border-line bg-white px-3 py-1.5 font-medium text-ink">
                Try again
              </button>
            </div>
          ) : null}
          {displayHasMoreProducts ? (
            <button type="button" onClick={showMoreProducts} disabled={loadingMoreProducts || (!indexProducts && loadingProducts)}
              className="mt-4 rounded-md border border-line bg-white px-4 py-2 text-sm font-medium text-ink disabled:opacity-60">
              {loadingMoreProducts ? "Loading…" : "Show more products"}
            </button>
          ) : null}
          </>
        )}
      </section>

      {selectedProduct && workflow ? (
        <>
          {/* The selected product, big: full-width photo with its
              specifications grouped by area, like the compare
              table. Closing the modal scrolls to this panel.
              Specs for a previous product read as still loading
              until the new product's fetch lands — never stale. */}
          <div ref={showcaseRef}>
            {selectedProduct.source === "sanity" ? (
              <div className="mt-8 rounded-xl border border-line bg-surface p-5">
                <p className="font-semibold text-ink">{selectedProduct.name}</p>
                {selectedProduct.summary ? <p className="mt-2 text-sm leading-relaxed text-muted">{selectedProduct.summary}</p> : null}
              </div>
            ) : (
            <SelectedProductShowcase
              product={selectedProduct}
              specsStatus={
                specsState.slug === selectedProduct.slug
                  ? specsState.status
                  : "loading"
              }
              definitions={
                specsState.slug === selectedProduct.slug
                  ? specsState.definitions
                  : []
              }
              values={
                specsState.slug === selectedProduct.slug
                  ? specsState.values
                  : {}
              }
            />
            )}
          </div>

          {/* Step 2 — your machine */}
          <section aria-labelledby="your-machine" className="mt-10">
            <h2 id="your-machine" className="text-xl font-semibold text-ink">
              2. Tell us about your home
            </h2>
            <p className="mt-1 text-sm text-muted">{workflow.intro}</p>
            <p className="mt-3 flex items-center gap-3 text-sm text-muted">
              <ProductThumb
                image={selectedProduct.image}
                name={selectedProduct.name}
              />
              <span>
                Checking{" "}
                <strong className="text-ink">{selectedProduct.name}</strong>.
                Questions marked * complete the check — anything left
                blank comes back as Unknown, never guessed.
              </span>
            </p>
            {matchingProfiles.length > 0 ? (
              <div className="mt-4">
                <p className="text-sm font-semibold text-ink">Saved devices</p>
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Use a saved device">
                  {matchingProfiles.map((profile) => (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => chooseProfile(profile)}
                      aria-pressed={selectedProfileId === profile.id}
                      title={profileSummary(profile) || undefined}
                      className={`rounded-full border px-3 py-1 text-sm ${
                        selectedProfileId === profile.id
                          ? "border-brand bg-brand text-white"
                          : "border-line bg-white text-ink"
                      }`}
                    >
                      {profile.name}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={chooseManual}
                    aria-pressed={selectedProfileId === null}
                    className={`rounded-full border px-3 py-1 text-sm ${
                      selectedProfileId === null
                        ? "border-brand bg-brand text-white"
                        : "border-line bg-white text-ink"
                    }`}
                  >
                    Enter manually
                  </button>
                </div>
                {selectedProfile && profileSummary(selectedProfile) ? (
                  <p className="mt-2 text-sm text-muted">
                    Answers filled in from {selectedProfile.name}
                    {` (${profileSummary(selectedProfile)})`} — change any
                    value to match your setup.
                  </p>
                ) : null}
              </div>
            ) : null}
            <div className="mt-4">
              <DeviceSpecFields
                workflow={workflow}
                deviceSpecs={deviceSpecs}
                onChange={setFieldValue}
                idPrefix="checker-field-"
              />
            </div>
            {missingAnswers.length > 0 ? (
              <p className="mt-4 rounded-md border border-line bg-surface px-3 py-2 text-sm text-muted" role="status">
                Answer the starred questions to run a real check: {missingAnswers.map((field) => field.label).join(", ")}.
              </p>
            ) : (
              <p className="mt-4 rounded-md border border-line bg-surface px-3 py-2 text-sm text-muted" role="status">
                Ready — every starred answer below will be used in the result.
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => runCheck(deviceSpecs)}
                disabled={checking || missingAnswers.length > 0}
                className="rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {checking ? "Checking…" : "Check compatibility"}
              </button>
              <button
                type="button"
                onClick={copyShareLink}
                className="rounded-md border border-line bg-white px-4 py-2.5 text-sm font-medium text-ink"
              >
                {copied ? "Link copied" : "Copy share link"}
              </button>
              <Link
                href={shareHref}
                className="text-sm text-brand hover:underline"
              >
                Open this check as a link
              </Link>
            </div>
            {error ? (
              <p role="alert" className="mt-3 text-sm text-status-incompatible">
                {error}
              </p>
            ) : null}
          </section>

          {/* Step 3 — results */}
          {result ? (
            <section
              aria-labelledby="check-result"
              aria-live="polite"
              className="mt-10 scroll-mt-24"
              ref={resultRef}
            >
              <h2
                id="check-result"
                className="flex items-center gap-3 text-xl font-semibold text-ink"
              >
                <ProductThumb
                  image={selectedProduct.image}
                  name={selectedProduct.name}
                />
                <span>3. Result for {selectedProduct.name}</span>
              </h2>
              <div className="mt-4">
                <CompatibilityResult
                  result={result}
                  productName={selectedProduct.name}
                  productImage={selectedProduct.image}
                >
                  <Link
                    href={`/products/${selectedProduct.slug}`}
                    className="font-medium text-brand hover:underline"
                  >
                    View {selectedProduct.name}
                  </Link>
                  <span aria-hidden="true">·</span>
                  <Link href="/methodology" className="font-medium text-brand hover:underline">
                    How compatibility is checked
                  </Link>
                </CompatibilityResult>
              </div>
            </section>
          ) : null}
        </>
      ) : null}

      {/* The pop-up: clicking a product in step 1 opens this for
          that product, with the device picker first. Controlled
          from here — it renders no trigger button of its own.
          Closing it keeps the selection and scrolls to the inline
          questions above, so the inline flow still works exactly
          as before. */}
      {selectedProduct ? (
        <CompatibilityModal
          product={{
            slug: selectedProduct.slug,
            name: selectedProduct.name,
            image: selectedProduct.image,
          }}
          categoryId={selectedProduct.category_id}
          workflow={workflow}
          deviceProfiles={deviceProfiles}
          rulesExist={rulesExist}
          deviceSpecs={deviceSpecs}
          onDeviceSpecsChange={(next) => {
            setDeviceSpecs(next);
            setResult(null);
            setError(null);
          }}
          open={picker.modalOpen}
          onClose={closeModal}
        />
      ) : null}
    </div>
  );
}
