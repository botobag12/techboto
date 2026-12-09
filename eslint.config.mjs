import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import jsdoc from "eslint-plugin-jsdoc";

const eslintConfig = defineConfig([
  ...nextVitals,
  // JSDoc discipline (ARCHITECTURE.md §9): JavaScript-only codebase,
  // so documented functions and validated types carry the weight
  // TypeScript would otherwise carry. The recommended set is kept,
  // except the rules that demand a prose description on every single
  // tag — types and the presence of the tag are the discipline;
  // per-tag prose on every prop is boilerplate, not understanding.
  jsdoc.configs["flat/recommended"],
  {
    rules: {
      "jsdoc/require-param-description": "off",
      "jsdoc/require-property-description": "off",
      "jsdoc/require-returns-description": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
