/**
 * Minimal plain-text rendering of Sanity portable text.
 *
 * Editorial bodies in Sanity are portable-text block arrays. A full
 * renderer (links, marks, embedded content) is a Phase 7 concern; this
 * helper extracts the plain paragraph text only, so category
 * introductions can be shown now without inventing a renderer or
 * dropping the copy. Non-text blocks are skipped.
 * @param {Array<object>|null|undefined} blocks Portable-text blocks.
 * @returns {string[]} One plain-text string per text block.
 */
export function portableTextToParagraphs(blocks) {
  if (!Array.isArray(blocks)) return [];
  const paragraphs = [];
  for (const block of blocks) {
    if (!block || block._type !== "block") continue;
    if (!Array.isArray(block.children)) continue;
    const text = block.children
      .filter((child) => child && child._type === "span")
      .map((child) => child.text || "")
      .join("");
    if (text.trim() !== "") paragraphs.push(text);
  }
  return paragraphs;
}

/**
 * Plain text of one portable-text block (spans joined, marks ignored).
 * @param {object|null|undefined} block
 * @returns {string}
 */
export function blockPlainText(block) {
  if (!block || !Array.isArray(block.children)) return "";
  return block.children
    .filter((child) => child && child._type === "span")
    .map((child) => child.text || "")
    .join("");
}

/**
 * True for links that leave the site. Anything starting with "/" is
 * an internal TechBoto link (including /products/<slug> and
 * /guides/<slug>); anything else with a scheme (http:, https:,
 * mailto:, …) is external and opens in a new tab.
 * @param {string} href
 * @returns {boolean}
 */
export function isExternalUrl(href) {
  if (typeof href !== "string" || href === "") return false;
  if (href.startsWith("/")) return false;
  return /^[a-z][a-z0-9+.-]*:/i.test(href);
}

/**
 * Group consecutive bullet list-item blocks into list groups so the
 * renderer can emit one <ul> per run. Every other block passes
 * through unchanged. Non-bullet list items (numbered lists are not
 * supported — see the renderer) are also passed through unchanged.
 * @param {Array<object>|null|undefined} blocks
 * @returns {Array<object>} Blocks and `{ _type: "list", items: [...] }` groups.
 */
export function groupPortableTextBlocks(blocks) {
  if (!Array.isArray(blocks)) return [];
  const grouped = [];
  for (const block of blocks) {
    if (!block) continue;
    if (block._type === "block" && block.listItem === "bullet") {
      const last = grouped[grouped.length - 1];
      if (last && last._type === "list") {
        last.items.push(block);
      } else {
        grouped.push({ _type: "list", items: [block] });
      }
    } else {
      grouped.push(block);
    }
  }
  return grouped;
}
