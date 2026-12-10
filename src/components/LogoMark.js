/**
 * LogoMark — the TechBoto logo: a bold white "T" on a navy tile,
 * whose crossbar sweeps down at the right end into a green check
 * tick (the Compatible status colour). The same mark is used
 * everywhere the brand appears: header, footer, admin header,
 * auth pages, favicon, apple icon, manifest icons and the OG
 * image. Hand-drawn SVG paths only — no text, no raster image.
 * On navy backgrounds the tile blends in and the T and check
 * read directly on the background.
 * @param {object} props
 * @param {string} [props.className] - Size classes, e.g. "h-9 w-9".
 * @returns {import("react").ReactElement} The logo mark.
 */
export default function LogoMark({ className = "h-9 w-9" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="64" height="64" rx="12" fill="#0F2D5C" />
      <path d="M12 17h30v9H33v22H23V26H12z" fill="#FFFFFF" />
      <polyline
        points="39,23 48,35 60,16"
        fill="none"
        stroke="#15803D"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
