import { formatSpecValue } from "../products/spec-values.js";

/**
 * Comparison engine (Phase 5) — deterministic, transparent, pure.
 *
 * The engine takes published products, their product types, the
 * shared product type's specification definitions and the stored
 * specification rows, and returns the side-by-side comparison: a
 * per-spec difference classification with margins and leaders, the
 * biggest differences, and per-area leaders. It never touches the
 * database and never invents a value: a missing specification is
 * "Not specified" and counts for nobody. Weighted scoring lives in
 * ./scoring.js; this file only classifies.
 *
 * Same-class rule (ARCHITECTURE.md §6, DATABASE_SCHEMA.md §2.2):
 * products must share a category and a product type. Where both
 * products' types carry a segment label, the segments must match
 * too. Anything else is refused with a plain-language reason — the
 * page shows the explanation, never a meaningless table.
 */

/**
 * Default relative difference worth flagging, when a definition
 * carries no difference_threshold_pct of its own (DATABASE_SCHEMA.md
 * §2.5).
 */
export const DEFAULT_DIFFERENCE_THRESHOLD_PCT = 5;

/**
 * @typedef {object} ComparedValue
 * @property {string} productId
 * @property {string|null} display Formatted value, or null when missing.
 * @property {boolean} present False when the product has no value
 *   for this spec — rendered as "Not specified", never guessed.
 */

/**
 * @typedef {object} ComparedSpec
 * @property {import("../products/queries").SpecificationDefinition} definition
 * @property {"same"|"similar"|"different"|"missing"|"not-compared"} status
 *   "same" — every value identical; "similar" — numbers that differ
 *   by less than the definition's threshold; "different" — a
 *   meaningful difference; "missing" — at least one product has no
 *   value; "not-compared" — the definition is not comparable
 *   (is_comparable is false) and is shown without classification.
 * @property {ComparedValue[]} values One entry per product, in the
 *   products' order.
 * @property {number|null} margin Absolute numeric difference
 *   (max − min), or the count of unshared list items, or null.
 * @property {number|null} marginPct Relative difference vs the lower
 *   value, in percent, or null when it cannot be expressed (a zero
 *   or negative base, or a non-numeric spec).
 * @property {string[]} leaderProductIds Products leading this spec
 *   (tied leaders are all listed); empty when the spec has no
 *   direction, when values are missing, or when all values are equal.
 */

/**
 * @typedef {object} AreaComparison
 * @property {string} area
 * @property {ComparedSpec[]} rows
 * @property {string[]|null} leaderProductIds The sole area leader,
 *   or null when tied or when no spec in the area has a leader.
 * @property {{[productId: string]: number}} wins Sole-leader spec
 *   counts per product in this area.
 */

/**
 * @typedef {object} ComparisonResult
 * @property {boolean} comparable
 * @property {string|null} reason Plain-language explanation when
 *   the products cannot be compared.
 * @property {Array<import("../products/queries").Product>} products
 * @property {ComparedSpec[]} rows
 * @property {ComparedSpec[]} biggestDifferences The "different"
 *   rows worth highlighting, key specs first, at most five.
 * @property {ComparedSpec[]} availableDifferences Different and
 *   one-sided recorded rows, full evidence first, at most eight.
 * @property {object} summary Available/fully/partially specified
 *   counts and unspecified labels per product.
 * @property {AreaComparison[]} areas
 */

/**
 * Round to two decimals (float arithmetic on stored values can
 * otherwise produce margins like 21.499999999999996).
 * @param {number} value
 * @returns {number}
 */
function round2(value) {
  return Math.round(value * 100) / 100;
}

/**
 * The typed raw value of one stored specification row, or null when
 * the row carries no usable value for its data type.
 * @param {import("../products/queries").SpecificationDefinition} definition
 * @param {import("../products/queries").ProductSpecification} row
 * @returns {number|boolean|string|string[]|number[]|null}
 */
function rawSpecValue(definition, row) {
  switch (definition.data_type) {
    case "number": {
      const value = Number(row.value_number);
      return Number.isFinite(value) ? value : null;
    }
    case "boolean":
      return row.value_boolean ?? null;
    case "text":
    case "enum":
    case "date":
      return row.value_text ?? null;
    case "list":
      return Array.isArray(row.value_json) ? row.value_json : null;
    default:
      return null;
  }
}

/**
 * Classify one specification across the compared products.
 * Exported for unit tests; compareProducts() is the entry point.
 * @param {import("../products/queries").SpecificationDefinition} definition
 * @param {Array<{ productId: string, row: import("../products/queries").ProductSpecification|null|undefined }>} entries
 * @returns {ComparedSpec}
 */
export function classifySpecDifference(definition, entries) {
  const values = entries.map(({ productId, row }) => {
    const display = row ? formatSpecValue(definition, row) : null;
    const raw =
      display !== null && display !== "" && row
        ? rawSpecValue(definition, row)
        : null;
    const present = raw !== null;
    return {
      productId,
      display: present ? display : null,
      present,
      raw,
    };
  });

  const base = {
    definition,
    values: values.map(({ productId, display, present }) => ({
      productId,
      display,
      present,
    })),
  };

  // Not a comparable spec: shown in the full table, never classified.
  if (definition.is_comparable === false) {
    return { ...base, status: "not-compared", margin: null, marginPct: null, leaderProductIds: [] };
  }

  // A missing value is never treated as equal, better, or worse.
  if (values.some((value) => !value.present)) {
    return { ...base, status: "missing", margin: null, marginPct: null, leaderProductIds: [] };
  }

  const presentValues = values;

  if (definition.data_type === "number") {
    const numbers = presentValues.map((value) => /** @type {number} */ (value.raw));
    const min = Math.min(...numbers);
    const max = Math.max(...numbers);
    const margin = round2(max - min);
    let marginPct = null;
    if (margin === 0) {
      marginPct = 0;
    } else if (min > 0) {
      marginPct = round2(((max - min) / min) * 100);
    }
    const threshold =
      definition.difference_threshold_pct ?? DEFAULT_DIFFERENCE_THRESHOLD_PCT;
    let status = "different";
    if (margin === 0) {
      status = "same";
    } else if (marginPct !== null && marginPct < threshold) {
      status = "similar";
    }
    // A leader is named only when the difference is meaningful:
    // a below-threshold ("similar") gap is not a win for anyone.
    let leaderProductIds = [];
    if (status === "different") {
      if (definition.higher_is_better === true) {
        leaderProductIds = presentValues
          .filter((value) => value.raw === max)
          .map((value) => value.productId);
      } else if (definition.higher_is_better === false) {
        leaderProductIds = presentValues
          .filter((value) => value.raw === min)
          .map((value) => value.productId);
      }
    }
    return { ...base, status, margin, marginPct, leaderProductIds };
  }

  if (definition.data_type === "boolean") {
    const distinct = new Set(presentValues.map((value) => value.raw));
    const status = distinct.size === 1 ? "same" : "different";
    let leaderProductIds = [];
    if (status === "different") {
      if (definition.higher_is_better === true) {
        leaderProductIds = presentValues
          .filter((value) => value.raw === true)
          .map((value) => value.productId);
      } else if (definition.higher_is_better === false) {
        leaderProductIds = presentValues
          .filter((value) => value.raw === false)
          .map((value) => value.productId);
      }
    }
    return { ...base, status, margin: null, marginPct: null, leaderProductIds };
  }

  if (definition.data_type === "list") {
    const sets = presentValues.map(
      (value) =>
        new Set(
          /** @type {Array<string|number>} */ (value.raw).map((element) =>
            String(element),
          ),
        ),
    );
    const first = [...sets[0]].sort().join("\u0000");
    const allEqual = sets.every(
      (set) => [...set].sort().join("\u0000") === first,
    );
    if (allEqual) {
      return { ...base, status: "same", margin: 0, marginPct: 0, leaderProductIds: [] };
    }
    const union = new Set(sets.flatMap((set) => [...set]));
    const intersection = new Set(
      [...union].filter((element) => sets.every((set) => set.has(element))),
    );
    return {
      ...base,
      status: "different",
      margin: union.size - intersection.size,
      marginPct: null,
      leaderProductIds: [],
    };
  }

  // text, enum, date (and any unknown type): equal or different.
  const distinct = new Set(presentValues.map((value) => value.raw));
  return {
    ...base,
    status: distinct.size === 1 ? "same" : "different",
    margin: null,
    marginPct: null,
    leaderProductIds: [],
  };
}

/**
 * The same-class rule: can these products be compared at all?
 * Exported for unit tests and for the compare page, which checks
 * this before loading definitions and specification rows.
 * @param {Array<import("../products/queries").Product>} products
 * @param {Map<string, import("../products/queries").ProductType>} productTypes
 * @param {Map<string, import("../products/queries").Category>} categories
 * @returns {{ comparable: boolean, reason: string|null }}
 */
export function checkComparable(products, productTypes, categories) {
  if (!Array.isArray(products) || products.length < 2) {
    return {
      comparable: false,
      reason:
        "A comparison needs at least two products. Add another product of the same type to compare.",
    };
  }
  const first = products[0];
  const firstType = productTypes.get(first.product_type_id);
  const firstCategory = categories.get(first.category_id);

  const otherCategory = products.find(
    (product) => product.category_id !== first.category_id,
  );
  if (otherCategory) {
    const otherCategoryName =
      categories.get(otherCategory.category_id)?.name || "another category";
    return {
      comparable: false,
      reason:
        `${first.name} is in ${firstCategory?.name || "one category"} and ` +
        `${otherCategory.name} is in ${otherCategoryName}. TechBoto only ` +
        `compares products that measure the same things, so pick products ` +
        `from the same category.`,
    };
  }

  const otherType = products.find(
    (product) => product.product_type_id !== first.product_type_id,
  );
  if (otherType) {
    const otherTypeName =
      productTypes.get(otherType.product_type_id)?.name || "a different type";
    return {
      comparable: false,
      reason:
        `${first.name} is a ${firstType?.name || "one type"} and ` +
        `${otherType.name} is a ${otherTypeName}. They measure different ` +
        `things, so a side-by-side comparison would not be meaningful. ` +
        `Compare products of the same type instead.`,
    };
  }

  // The segment lock follows from the product type: every product
  // of one type shares that type's segment, so the type check above
  // already enforces it (DATABASE_SCHEMA.md §2.2). If segments ever
  // become per-product, a cross-segment refusal belongs here.

  return { comparable: true, reason: null };
}

/**
 * Compare a set of products of the same class.
 * @param {object} input
 * @param {Array<import("../products/queries").Product>} input.products
 * @param {Map<string, import("../products/queries").ProductType>} input.productTypes
 * @param {Map<string, import("../products/queries").Category>} input.categories
 * @param {Array<import("../products/queries").SpecificationDefinition>} input.definitions
 *   Definitions for the shared product type, in display order.
 * @param {Map<string, Array<import("../products/queries").ProductSpecification>>} input.specsByProduct
 *   Stored specification rows per product id.
 * @returns {ComparisonResult}
 */
export function compareProducts({
  products,
  productTypes,
  categories,
  definitions,
  specsByProduct,
}) {
  const check = checkComparable(products, productTypes, categories);
  if (!check.comparable) {
    return {
      comparable: false,
      reason: check.reason,
      products,
      rows: [],
      biggestDifferences: [],
      availableDifferences: [],
      summary: null,
      areas: [],
    };
  }

  const rows = definitions.map((definition) => {
    const entries = products.map((product) => {
      const stored = specsByProduct.get(product.id) ?? [];
      const row = stored.find(
        (candidate) => candidate.spec_definition_id === definition.id,
      );
      return { productId: product.id, row: row ?? null };
    });
    return classifySpecDifference(definition, entries);
  });

  // Biggest differences: meaningful differences only, key specs
  // first, then the largest relative margin. Categorical and list
  // differences have no percentage margin — a full difference in
  // kind counts as a 100% difference for ordering.
  const biggestDifferences = rows
    .filter((row) => row.status === "different")
    .sort((a, b) => {
      if (a.definition.is_key_spec !== b.definition.is_key_spec) {
        return a.definition.is_key_spec ? -1 : 1;
      }
      const pctA = a.marginPct ?? 100;
      const pctB = b.marginPct ?? 100;
      if (pctA !== pctB) return pctB - pctA;
      return a.definition.label.localeCompare(b.definition.label);
    })
    .slice(0, 5);

  // Available-feature differences: a row recorded for only one
  // product is still useful comparison evidence, so it is
  // highlighted after rows specified for everyone instead of being
  // buried as a generic "missing" row. Rows specified for nobody
  // never appear here; they are listed separately as unspecified.
  const availableDifferences = rows
    .filter((row) => row.status === "different" ||
      (row.status === "missing" && row.values.some((value) => value.present)))
    .sort((a, b) => {
      const partialA = a.status === "missing" ? 1 : 0;
      const partialB = b.status === "missing" ? 1 : 0;
      if (partialA !== partialB) return partialA - partialB;
      if (a.definition.is_key_spec !== b.definition.is_key_spec) {
        return a.definition.is_key_spec ? -1 : 1;
      }
      return a.definition.label.localeCompare(b.definition.label);
    })
    .slice(0, 8);

  const summary = {
    availableFeatures: rows.filter((row) => row.values.some((v) => v.present)).length,
    fullySpecified: rows.filter((row) => row.values.every((v) => v.present)).length,
    partiallySpecified: rows.filter((row) =>
      row.values.some((v) => v.present) && row.values.some((v) => !v.present)).length,
    unspecifiedFeatures: rows.filter((row) => row.values.every((v) => !v.present)).length,
    unspecifiedCells: rows.reduce(
      (total, row) => total + row.values.filter((v) => !v.present).length, 0),
    differences: rows.filter((row) => row.status === "different").length,
    unspecifiedByProduct: products.map((product) => ({
      productId: product.id,
      name: product.name,
      labels: rows
        .filter((row) => !row.values.find((v) => v.productId === product.id)?.present)
        .map((row) => row.definition.label),
    })),
  };

  // Per-area leaders: the product with the most sole-leader specs
  // in the area. A tie, or an area with no leader at all, has no
  // single leader — the table says so rather than picking one.
  const areas = [];
  const byArea = new Map();
  for (const row of rows) {
    const area = row.definition.area || "General";
    if (!byArea.has(area)) byArea.set(area, []);
    byArea.get(area).push(row);
  }
  for (const [area, areaRows] of byArea.entries()) {
    const wins = {};
    for (const product of products) wins[product.id] = 0;
    for (const row of areaRows) {
      if (row.leaderProductIds.length === 1) {
        wins[row.leaderProductIds[0]] += 1;
      }
    }
    const maxWins = Math.max(...Object.values(wins));
    const leaders = Object.entries(wins)
      .filter(([, count]) => count === maxWins && count > 0)
      .map(([productId]) => productId);
    areas.push({
      area,
      // Available evidence first; rows specified for nobody sink to
      // the end of their area instead of drowning the comparison.
      rows: [...areaRows].sort((a, b) => {
        const rank = (row) => row.status === "different" ? 0
          : row.values.every((v) => v.present) ? 1
          : row.values.some((v) => v.present) ? 2 : 3;
        return rank(a) - rank(b) ||
          (a.definition.display_order ?? 0) - (b.definition.display_order ?? 0);
      }),
      leaderProductIds: leaders.length === 1 ? leaders : null,
      wins,
    });
  }

  return {
    comparable: true,
    reason: null,
    products,
    rows,
    biggestDifferences,
    availableDifferences,
    summary,
    areas,
  };
}
