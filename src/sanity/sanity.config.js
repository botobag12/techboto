"use client";

/**
 * Sanity Studio configuration, mounted on the `/studio` route
 * (src/app/studio/[[...tool]]/page.js). Same setup as
 * TrackAllInOne: the Studio is embedded in the Next.js site and
 * connects to the Sanity project named in the env module
 * (./env.js) — project k9hdnqf8, dataset production. Signing in
 * is done in the Studio itself, with the Sanity account that owns
 * the project.
 *
 * Note: TrackAllInOne also loads the Vision plugin, but the
 * installed `sanity` version here (5.14.1, after the owner's
 * npm audit fix) does not export `sanity/vision`, so Vision is
 * not available until Sanity is upgraded. Everything else matches.
 */
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { dataset, projectId } from "./env";
import guide from "./schemas/guide";
import post from "./schemas/post";
import categoryIntro from "./schemas/categoryIntro";
import methodologyPage from "./schemas/methodologyPage";
import helpPage from "./schemas/helpPage";
import questionGuide from "./schemas/questionGuide";
import brandProfile from "./schemas/brandProfile";
import productProfile from "./schemas/productProfile";
import smartHomeCategory from "./schemas/smartHomeCategory";

export default defineConfig({
  name: "techboto-studio",
  title: "TechBoto Studio",
  basePath: "/studio",
  projectId,
  dataset,
  plugins: [structureTool()],
  schema: {
    types: [
      guide,
      post,
      questionGuide,
      categoryIntro,
      methodologyPage,
      helpPage,
      // Detailed directory profiles: publishing in Studio is the
      // whole act; the site joins by slug (src/lib/directory/).
      brandProfile,
      productProfile,
      smartHomeCategory,
    ],
  },
});
