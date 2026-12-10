/**
 * Web app manifest — served at /manifest.webmanifest.
 *
 * Icons are the TechBoto logo mark (navy tile, white T, green
 * check) rendered as PNGs in public/icons. No manifest existed
 * before; this is the first one.
 * @returns {object} The manifest.
 */
export default function manifest() {
  return {
    name: "TechBoto",
    short_name: "TechBoto",
    description:
      "Discover technology products, compare specifications side by side, and check whether a product is compatible with the devices you already own. Independent — not a store.",
    start_url: "/",
    display: "standalone",
    background_color: "#0F2D5C",
    theme_color: "#0F2D5C",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
