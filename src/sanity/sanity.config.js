import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import guide from "./schemas/guide";
import post from "./schemas/post";
import categoryIntro from "./schemas/categoryIntro";
import methodologyPage from "./schemas/methodologyPage";
import helpPage from "./schemas/helpPage";

/**
 * Sanity Studio configuration.
 *
 * The Studio is embedded in the public site at /studio (as well as
 * runnable locally with `npm run sanity`). It requires a Sanity
 * project: set NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local first —
 * the project exists (k9hdnqf8, dataset production).
 */
export default defineConfig({
  name: "techboto-studio",
  title: "TechBoto Studio",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  basePath: "/studio",
  plugins: [structureTool()],
  schema: {
    types: [guide, post, categoryIntro, methodologyPage, helpPage],
  },
});
