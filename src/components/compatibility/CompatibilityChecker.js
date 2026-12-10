"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import StatusBadge from "@/components/compatibility/StatusBadge";
import ProductThumb from "@/components/products/ProductThumb";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { getWorkflowForCategory } from "@/lib/compatibility/workflows";
import { buildCompatibilityHref } from "@/lib/compatibility/share";

/**
 * CompatibilityChecker — the /compatibility page (Phase 6).
 *
 * 1. Pick a product from the published catalogue (filterable by
 *    category). 2. Answer the questions for that product's
 *    category — the form is driven by the workflow, so the checker
 *    only asks for information the rules need. 3. Run the check:
 *    the Route Handler loads the product's verified specs and the
 *    active rules and evaluates them with the deterministic
 *    engine. 4. Read the per-feature results and the overall
 *    verdict. A share link reproduces the same check for anyone.
 *
 * No personal data is stored: the answers live in the browser
 * and in the share link only. A question left blank (or answered
 * "I don't know") leaves that feature Unknown — never guessed.
 * @param {object} props
 * @param {Array<{ id: string, name: string, slug: string, model: string|null, category_id: string, product_type_id: string, brandName: string|null, image: { src: string, alt: string } | null }>} props.products
 * @param {Array<{ id: string, name: string, slug: string }>} props.categories
 * @param {Record<string, string>} props.typeNames Product type id → name.
 * @param {boolean} props.rulesExist Whether any active rules exist.
 * @param {string|null} props.initialProductSlug Product slug from ?product=.
 * @param {Record<string, unknown>} props.initialDeviceSpecs Device specs from the share link.
 * @returns {import("react").ReactElement}
 */
export default function CompatibilityChecker({
  products,
  categories,
  typeNames,
  rulesExist,
  initialProductSlug,
  initialDeviceSpecs,
}) {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedSlug, setSelectedSlug] = useState(initialProductSlug);
  const [deviceSpecs, setDeviceSpecs] = useState(initialDeviceSpecs ?? {});
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const autoRan = useRef(false);

  const selectedProduct = useMemo(
    () => products.find((product) => product.slug === selectedSlug) ?? null,
    [products, selectedSlug],
  );
  const selectedCategory = useMemo(
    () =>
      categories.find(
        (category) => category.id === selectedProduct?.category_id,
      ) ?? null,
    [categories, selectedProduct],
  );
  const workflow = useMemo(
    () =>
      selectedCategory
        ? getWorkflowForCategory(selectedCategory.slug)
        : null,
    [selectedCategory],
  );

  const visibleProducts = useMemo(() => {
    if (categoryFilter === "all") return products;
    return products.filter(
      (product) => product.category_id === categoryFilter,
    );
  }, [products, categoryFilter]);

  /**
   * Run the check for the current product and answers.
   * @param {Record<string, unknown>} specs Device specs to check.
   * @returns {Promise<void>}
   */
  async function runCheck(specs) {
    if (!selectedProduct) return;
    setChecking(true);
    setError(null);
    try {
      const response = await fetch("/api/compatibility/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: selectedProduct.slug,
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

  // A share link with a product and answers runs once on load.
  useEffect(() => {
    if (
      !autoRan.current &&
      selectedProduct &&
      initialDeviceSpecs &&
      Object.keys(initialDeviceSpecs).length > 0
    ) {
      autoRan.current = true;
      runCheck(initialDeviceSpecs);
    }
    // Only on mount: the inputs are the shared link's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Select a product to check, keeping the answers the new
   * product's category also asks for.
   * @param {{ slug: string, category_id: string }} product
   * @returns {void}
   */
  function selectProduct(product) {
    setSelectedSlug(product.slug);
    setResult(null);
    setError(null);
    // Keep answers that the new product's category also asks
    // for; drop the rest.
    const nextWorkflow = getWorkflowForCategory(
      categories.find((category) => category.id === product.category_id)
        ?.slug ?? "",
    );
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
   * Set one device answer; an empty value removes the answer so
   * the feature reports Unknown rather than a guess.
   * @param {string} key
   * @param {unknown} value
   * @returns {void}
   */
  function setFieldValue(key, value) {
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
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            aria-pressed={categoryFilter === "all"}
            className={`rounded-full border px-3 py-1 text-sm ${
              categoryFilter === "all"
                ? "border-brand bg-brand text-white"
                : "border-line bg-white text-ink"
            }`}
          >
            All categories
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setCategoryFilter(category.id)}
              aria-pressed={categoryFilter === category.id}
              className={`rounded-full border px-3 py-1 text-sm ${
                categoryFilter === category.id
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-white text-ink"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {visibleProducts.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No products in this category yet"
              description="There are no published products to check here yet."
            />
          </div>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {visibleProducts.map((product) => {
              const isSelected = product.slug === selectedSlug;
              return (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => selectProduct(product)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-start gap-3 rounded-lg border bg-white p-4 text-left shadow-sm ${
                      isSelected
                        ? "border-brand ring-2 ring-brand"
                        : "border-line"
                    }`}
                  >
                    <ProductThumb image={product.image} name={product.name} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink">
                        {product.name}
                      </span>
                      <span className="mt-1 block text-sm text-muted">
                        {[product.brandName, typeNames[product.product_type_id]]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                      <span className="mt-2 block text-sm font-medium text-brand">
                        {isSelected ? "Selected" : "Check compatibility"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {selectedProduct && workflow ? (
        <>
          {/* Step 2 — your machine */}
          <section aria-labelledby="your-machine" className="mt-10">
            <h2 id="your-machine" className="text-xl font-semibold text-ink">
              2. Tell us about your machine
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
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {workflow.fields.map((field) => (
                <div
                  key={field.key}
                  className="rounded-lg border border-line bg-white p-4 shadow-sm"
                >
                  <label
                    htmlFor={`field-${field.key}`}
                    className="block text-sm font-semibold text-ink"
                  >
                    {field.label}
                    {field.required ? " *" : ""}
                  </label>
                  {field.help ? (
                    <p className="mt-1 text-xs text-muted">{field.help}</p>
                  ) : null}
                  <div className="mt-2">
                    {field.type === "select" ? (
                      <select
                        id={`field-${field.key}`}
                        value={deviceSpecs[field.key] ?? ""}
                        onChange={(event) =>
                          setFieldValue(field.key, event.target.value || undefined)
                        }
                        className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink"
                      >
                        <option value="">I don&apos;t know</option>
                        {field.options?.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : null}
                    {field.type === "multiselect" ? (
                      <fieldset>
                        <legend className="sr-only">{field.label}</legend>
                        <div className="flex flex-wrap gap-2">
                          {field.options?.map((option) => {
                            const checked = (
                              deviceSpecs[field.key] ?? []
                            ).includes(option);
                            return (
                              <label
                                key={option}
                                className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${
                                  checked
                                    ? "border-brand bg-brand-soft text-brand"
                                    : "border-line bg-white text-ink"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  className="sr-only"
                                  checked={checked}
                                  onChange={(event) => {
                                    const current =
                                      deviceSpecs[field.key] ?? [];
                                    const next = event.target.checked
                                      ? [...current, option]
                                      : current.filter(
                                          (item) => item !== option,
                                        );
                                    setFieldValue(
                                      field.key,
                                      next.length > 0 ? next : undefined,
                                    );
                                  }}
                                />
                                {option}
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    ) : null}
                    {field.type === "number" ? (
                      <div className="flex items-center gap-2">
                        <input
                          id={`field-${field.key}`}
                          type="number"
                          min={field.min}
                          max={field.max}
                          value={deviceSpecs[field.key] ?? ""}
                          onChange={(event) =>
                            setFieldValue(
                              field.key,
                              event.target.value === ""
                                ? undefined
                                : Number(event.target.value),
                            )
                          }
                          className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink"
                        />
                        {field.unit ? (
                          <span className="text-sm text-muted">
                            {field.unit}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                    {field.type === "boolean" ? (
                      <fieldset>
                        <legend className="sr-only">{field.label}</legend>
                        <div className="flex gap-2">
                          {[
                            { value: true, label: "Yes" },
                            { value: false, label: "No" },
                            { value: undefined, label: "I don't know" },
                          ].map((choice) => {
                            const active =
                              deviceSpecs[field.key] === choice.value ||
                              (choice.value === undefined &&
                                deviceSpecs[field.key] === undefined);
                            return (
                              <label
                                key={choice.label}
                                className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${
                                  active
                                    ? "border-brand bg-brand-soft text-brand"
                                    : "border-line bg-white text-ink"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`field-${field.key}`}
                                  className="sr-only"
                                  checked={active}
                                  onChange={() =>
                                    setFieldValue(field.key, choice.value)
                                  }
                                />
                                {choice.label}
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => runCheck(deviceSpecs)}
                disabled={checking}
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
              className="mt-10"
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
                <Card>
                  <div className="flex flex-wrap items-center gap-3">
                    <StatusBadge status={result.overallStatus} />
                    <p className="font-semibold text-ink">{result.summary}</p>
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    {result.recommendation}
                  </p>
                  {result.fitScore !== null &&
                  result.overallStatus !== "incompatible" ? (
                    <p className="mt-3 text-sm text-ink">
                      <strong>Fit score: {result.fitScore} / 100.</strong>{" "}
                      <span className="text-muted">
                        A fit score is a weighted summary of the features
                        we could check. It is not a probability that the
                        product will work.
                      </span>
                    </p>
                  ) : null}
                </Card>
              </div>

              <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white shadow-sm">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-surface">
                      <th scope="col" className="px-4 py-3 font-semibold text-ink">
                        Feature
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold text-ink">
                        Result
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold text-ink">
                        What it means
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.featureResults.map((feature) => (
                      <tr
                        key={feature.featureKey}
                        className="border-b border-line last:border-b-0"
                      >
                        <td className="px-4 py-3 align-top">
                          <span className="font-medium text-ink">
                            {feature.featureLabel}
                          </span>
                          {feature.isMandatory ? (
                            <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-muted">
                              Mandatory
                            </span>
                          ) : null}
                          {feature.detail ? (
                            <span className="mt-1 block text-xs text-muted">
                              {feature.detail}
                            </span>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <StatusBadge status={feature.status} />
                        </td>
                        <td className="px-4 py-3 align-top text-muted">
                          {feature.explanation}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {result.unknownQuestions.length > 0 ? (
                <div className="mt-4">
                  <Card title="What to check before buying">
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
                      {result.unknownQuestions.map((question, index) => (
                        <li key={index}>{question}</li>
                      ))}
                    </ul>
                  </Card>
                </div>
              ) : null}

              <p className="mt-4 flex items-center gap-3 text-sm text-muted">
                <ProductThumb
                  image={selectedProduct.image}
                  name={selectedProduct.name}
                />
                <span>
                  <Link
                    href={`/products/${selectedProduct.slug}`}
                    className="text-brand hover:underline"
                  >
                    View {selectedProduct.name}
                  </Link>{" "}
                  ·{" "}
                  <Link href="/methodology" className="text-brand hover:underline">
                    How compatibility is checked
                  </Link>
                </span>
              </p>
            </section>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
