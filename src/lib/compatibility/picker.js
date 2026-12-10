import { productCardImage } from "../products/media.js";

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
    image: image ? { src: image.src, alt: image.alt } : null,
  };
}
