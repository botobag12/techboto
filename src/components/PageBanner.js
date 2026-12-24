import { createElement } from "react";

// Written with React.createElement (no JSX) on purpose: the test
// runner is plain `node --test` with no JSX transform, so a JSX
// component could not be imported by its unit test (see
// tests/page-banner.test.js). The rendered output is identical to
// the JSX equivalent.

/**
 * Slim full-width page banner — the header for the five landing
 * pages (categories, compare, compatibility, guides, blog). The
 * image is the section background with the page title and intro
 * overlaid, dimmed by the same white gradient wash as the homepage
 * hero (src/app/page.js) so the dark text stays readable. Much
 * shorter than the homepage hero: 224px on mobile, 256px on
 * desktop. The image is decorative — it shows generic technology,
 * never a real product — so it carries an empty alt and is hidden
 * from assistive technology.
 * @param {object} props
 * @param {string} props.title Page title, rendered as the page h1.
 * @param {string} [props.subtitle] Intro line under the title.
 * @param {string} props.image Banner image path (public folder).
 * @param {number} [props.imageWidth] Intrinsic image width.
 * @param {number} [props.imageHeight] Intrinsic image height.
 * @returns {import("react").ReactElement}
 */
export default function PageBanner({
  title,
  subtitle,
  image,
  imageWidth = 2352,
  imageHeight = 1008,
}) {
  return createElement(
    "section",
    { className: "relative h-56 overflow-hidden bg-surface md:h-64" },
    createElement(
      "div",
      { className: "absolute inset-0", "aria-hidden": "true" },
      createElement("img", {
        src: image,
        srcSet: image.endsWith(".webp")
          ? `${image.replace(/\.webp$/, "-768.webp")} 768w, ${image.replace(/\.webp$/, "-1280.webp")} 1280w, ${image} 2352w`
          : undefined,
        sizes: "100vw",
        alt: "",
        className: "h-full w-full object-cover",
        width: imageWidth,
        height: imageHeight,
        fetchPriority: "high",
      }),
      createElement("div", {
        className:
          "absolute inset-0 bg-gradient-to-r from-white/90 via-white/70 to-white/45",
      }),
    ),
    createElement(
      "div",
      {
        className:
          "relative mx-auto flex h-full max-w-6xl flex-col justify-center px-4",
      },
      createElement(
        "h1",
        { className: "text-3xl font-bold text-ink md:text-4xl" },
        title,
      ),
      subtitle
        ? createElement(
            "p",
            { className: "mt-3 max-w-2xl leading-relaxed text-muted" },
            subtitle,
          )
        : null,
    ),
  );
}
