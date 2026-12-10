"use client";

import { NextStudio } from "next-sanity/studio";
import config from "@/sanity/sanity.config";

/**
 * Client wrapper for the embedded Sanity Studio.
 *
 * The Studio config imports the `sanity` package, which creates
 * React contexts at module scope and cannot be evaluated in the
 * Next.js server bundle — importing it from the route page broke
 * the production build ("createContext is not a function" while
 * collecting page data for /studio). The config must therefore only
 * be imported from a client component. The route page stays a server
 * component so it can export the Studio metadata.
 * @returns {import("react").JSX.Element}
 */
export default function Studio() {
  return <NextStudio config={config} />;
}
