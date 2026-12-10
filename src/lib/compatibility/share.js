import { productSlugSchema } from "./validation.js";

/**
 * Shareable compatibility links (Phase 6).
 *
 * A check is fully described by the product slug and the device
 * specs, so the share link is a plain query string — no check row
 * is stored, no personal data leaves the browser, and anyone
 * opening the link sees the same deterministic result:
 *
 *   /compatibility?product=anker-565-usb-c-hub&host_connection=USB-C&power_delivery_w=65
 *
 * Booleans encode as `yes` / `no`; multiselect values as a
 * comma-separated list. Every value is validated against the
 * workflow for the product's category on the way in: an unknown
 * key, a value that is not one of the field's options, or a number
 * outside the field's range is dropped, so a tampered or stale
 * link degrades to Unknown instead of a wrong verdict.
 */

/**
 * Encode one device value for the query string.
 * @param {unknown} value
 * @returns {string|null} Null when the value cannot be encoded.
 */
function encodeValue(value) {
  if (typeof value === "boolean") return value ? "yes" : "no";
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  if (typeof value === "string" && value.length > 0) return value;
  if (Array.isArray(value) && value.length > 0) {
    return value.map(String).join(",");
  }
  return null;
}

/**
 * Build the shareable URL for a check. Keys are sorted so the same
 * check always produces the same link.
 * @param {string} productSlug
 * @param {Record<string, unknown>} deviceSpecs
 * @returns {string}
 */
export function buildCompatibilityHref(productSlug, deviceSpecs) {
  const params = new URLSearchParams();
  if (productSlug) params.set("product", productSlug);
  for (const key of Object.keys(deviceSpecs ?? {}).sort()) {
    const encoded = encodeValue(deviceSpecs[key]);
    if (encoded !== null) params.set(key, encoded);
  }
  const query = params.toString();
  return query ? `/compatibility?${query}` : "/compatibility";
}

/**
 * Parse one raw query value against a workflow field, returning
 * the typed value or undefined when it does not validate.
 * @param {import("./workflows").WorkflowField} field
 * @param {string} raw
 * @returns {string|number|boolean|string[]|undefined}
 */
function parseFieldValue(field, raw) {
  if (raw === "" || raw === undefined || raw === null) return undefined;
  switch (field.type) {
    case "select": {
      return field.options?.includes(raw) ? raw : undefined;
    }
    case "multiselect": {
      const values = raw
        .split(",")
        .map((value) => value.trim())
        .filter((value) => value.length > 0);
      const valid = values.filter((value) =>
        field.options?.includes(value),
      );
      return valid.length > 0 ? valid : undefined;
    }
    case "number": {
      const value = Number(raw);
      if (!Number.isFinite(value)) return undefined;
      if (field.min !== undefined && value < field.min) return undefined;
      if (field.max !== undefined && value > field.max) return undefined;
      return value;
    }
    case "boolean": {
      if (raw === "yes" || raw === "true") return true;
      if (raw === "no" || raw === "false") return false;
      return undefined;
    }
    default:
      return undefined;
  }
}

/**
 * Parse the query params of a shared link into a product slug and
 * device specs, validated against the workflow for the product's
 * category. `searchParams` is the plain object Next.js passes to
 * a page (values are strings), or a URLSearchParams instance.
 * @param {Record<string, string|string[]|undefined>|URLSearchParams} searchParams
 * @param {import("./workflows").CategoryWorkflow|null} workflow
 * @returns {{ productSlug: string|null, deviceSpecs: Record<string, unknown> }}
 */
export function parseCompatibilitySearchParams(searchParams, workflow) {
  const get = (key) => {
    if (typeof searchParams?.get === "function") {
      return searchParams.get(key) ?? undefined;
    }
    const value = searchParams?.[key];
    return Array.isArray(value) ? value[0] : value;
  };

  let productSlug = null;
  const rawProduct = get("product");
  if (
    typeof rawProduct === "string" &&
    productSlugSchema.safeParse(rawProduct).success
  ) {
    productSlug = rawProduct;
  }

  const deviceSpecs = {};
  if (workflow) {
    for (const field of workflow.fields) {
      const raw = get(field.key);
      if (typeof raw !== "string") continue;
      const value = parseFieldValue(field, raw);
      if (value !== undefined) deviceSpecs[field.key] = value;
    }
  }
  return { productSlug, deviceSpecs };
}
