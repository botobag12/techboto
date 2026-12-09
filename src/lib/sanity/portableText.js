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
