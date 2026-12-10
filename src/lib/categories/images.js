/**
 * Category thumbnail images — one generic editorial photo per
 * category. These are NOT product photographs: they are stock
 * editorial images (Pexels, free licence — see
 * IMAGE_AND_DATA_SOURCES.md §2.2 and
 * public/images/categories/README.md for provenance). Files are
 * stored in the repo under public/images/categories/ and served
 * locally; nothing is hotlinked.
 *
 * The map is keyed by category slug (the same slugs the database
 * seeds). An unknown slug returns null and callers render no image.
 */

/**
 * @typedef {object} CategoryImage
 * @property {string} src Local public path of the thumbnail file.
 * @property {string} alt Alt text describing the photo.
 */

/** @type {{ [slug: string]: CategoryImage }} */
export const CATEGORY_IMAGES = {
  photography: {
    src: "/images/categories/photography.jpg",
    alt: "Camera lens on a wooden desk",
  },
  "computer-accessories": {
    src: "/images/categories/computer-accessories.jpg",
    alt: "Desk setup with a monitor, keyboard, mouse and headphones",
  },
  "nas-storage": {
    src: "/images/categories/nas-storage.jpg",
    alt: "Server room with rows of network and storage racks",
  },
  "assistive-technology": {
    src: "/images/categories/assistive-technology.jpg",
    alt: "A man in a wheelchair using a laptop",
  },
  "smart-home": {
    src: "/images/categories/smart-home.jpg",
    alt: "A smart speaker on a coffee table in a living room",
  },
};

/**
 * The thumbnail for a category slug, or null when the slug has no
 * thumbnail (callers render no image rather than a broken one).
 * @param {string} slug Category slug.
 * @returns {CategoryImage|null}
 */
export function categoryImage(slug) {
  return CATEGORY_IMAGES[slug] || null;
}
