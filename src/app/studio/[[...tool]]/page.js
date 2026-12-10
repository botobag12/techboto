import {
  metadata as studioMetadata,
  viewport as studioViewport,
} from "next-sanity/studio";
import Studio from "@/components/sanity/Studio";

// The Studio shell is static; the editor itself loads client-side
// once the page is served.
export const dynamic = "force-static";

// next-sanity's default metadata already sets robots to noindex;
// keep that and give the route the TechBoto Studio title, using
// the same robots object form as the /design-system page.
export const metadata = {
  ...studioMetadata,
  title: "TechBoto Studio",
  robots: { index: false, follow: false },
};

export const viewport = {
  ...studioViewport,
};

/**
 * Embedded Sanity Studio route (/studio).
 *
 * The Studio itself is a client component (src/components/sanity/
 * Studio.js) — see there for why the config cannot be imported
 * here. Signing in is done in the Studio itself, with a Sanity
 * project account.
 * @returns {import("react").JSX.Element}
 */
export default function StudioPage() {
  return <Studio />;
}
