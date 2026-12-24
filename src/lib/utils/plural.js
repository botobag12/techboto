/**
 * "1 product" / "20 products" — count plus correctly pluralised
 * noun, with the separating space guaranteed. `noun` may be given
 * singular ("product") or plural ("products"); both work so call
 * sites cannot double-pluralise ("productss").
 * @param {number} count
 * @param {string} noun singular or plural noun
 * @returns {string}
 */
export function countNoun(count, noun) {
  const singular = noun.endsWith("s") ? noun.slice(0, -1) : noun;
  return `${count} ${count === 1 ? singular : `${singular}s`}`;
}
