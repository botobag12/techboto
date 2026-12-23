/**
 * Brand display-name normalisation. Catalogue/Sanity titles are
 * sometimes title-cased from slugs ("Adt"), which mangles brands
 * whose official styling is an acronym. Only well-known acronym
 * brands are mapped, and only when the whole name matches — never
 * guess casing for ordinary brand names.
 */
const ACRONYM_BRANDS = {
  adt: "ADT",
  ikea: "IKEA",
  lg: "LG",
  ge: "GE",
  hp: "HP",
  tcl: "TCL",
  jbl: "JBL",
  eufy: "eufy",
};

/**
 * @param {string|null|undefined} name Raw brand name.
 * @returns {string|null|undefined} Display name.
 */
export function brandDisplayName(name) {
  if (typeof name !== "string") return name;
  const trimmed = name.trim();
  return ACRONYM_BRANDS[trimmed.toLowerCase()] ?? name;
}
