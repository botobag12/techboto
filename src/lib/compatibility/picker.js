import { productCardImage } from "../products/media.js";
import { sanityProfileCardImage } from "../sanity/images.js";

/**
 * The compatibility picker's view of one product: the smallest
 * shape the checker needs (identity, names, category/type and the
 * thumbnail image). Pure function, so it is unit-tested without a
 * database (tests/compatibility-picker.test.js). The page in
 * src/app/compatibility/page.js maps the loaded products through
 * it — the full product rows (with the primary_media embed) never
 * reach the client component.
 * @param {import("../products/queries").Product} product
 * @returns {{ id: string, name: string, slug: string,
 *   model: string|null, category_id: string, product_type_id: string,
 *   brandName: string|null,
 *   image: { src: string, alt: string } | null }}
 */
export function compatibilityProductView(product) {
  const image = productCardImage(product);
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    model: product.model,
    category_id: product.category_id,
    product_type_id: product.product_type_id,
    brandName: product.brands?.name ?? null,
    brandSlug: product.brands?.slug ?? null,
    productTypeSlug: product.typeSlug ?? null,
    source: "catalogue",
    image: image ? { src: image.src, alt: image.alt } : null,
  };
}

/**
 * The checker's pick state: which product is selected, and
 * whether the compatibility modal is open for it. One product at
 * a time — there is no multi-product checking anywhere in this
 * flow.
 * @typedef {object} PickerState
 * @property {string|null} selectedSlug The selected product's slug.
 * @property {boolean} modalOpen Whether the modal is open.
 */

/**
 * The next picker state when a product is clicked: the product is
 * selected AND the compatibility modal opens for it right away,
 * so the user never has to scroll to find the device questions.
 * The button never just flips to "Selected" and leaves the user
 * wondering what to do next.
 * @param {PickerState} state
 * @param {{ slug: string }} product
 * @returns {PickerState}
 */
export function pickProductState(state, product) {
  return { selectedSlug: product.slug, modalOpen: true };
}

/**
 * The next picker state when the modal closes: the selection
 * stays exactly as it was — only the modal flag changes — so the
 * inline questions below still work for the same product.
 * @param {PickerState} state
 * @returns {PickerState}
 */
export function closeModalState(state) {
  return { ...state, modalOpen: false };
}

/** Picker view for a Sanity detailed productProfile (all 1,534). */
export function compatibilitySanityProductView(profile) {
  const image = sanityProfileCardImage(profile, profile.title);
  return {
    id: profile._id ?? profile.slug,
    name: profile.title,
    slug: profile.slug,
    model: profile.modelNumber ?? null,
    category_id: "smart-home",
    product_type_id: profile.productTypeSlug ?? "home-automation-device",
    productTypeSlug: profile.productTypeSlug ?? "home-automation-device",
    brandName: profile.brandSlug ? profile.brandSlug.replace(/-/g, " ") : null,
    brandSlug: profile.brandSlug ?? null,
    source: "sanity",
    summary: profile.summary ?? null,
    image: image ? { src: image.src, alt: image.alt } : null,
  };
}
