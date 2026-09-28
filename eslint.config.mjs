import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Local artifacts: Lighthouse runs, verify screenshots, rendered brand exports.
    ".lighthouse-local/**",
    "lh/**",
    ".verify/**",
    ".next-verify/**",
    "brand/export/**",
    // Launch film: captures, the bed and renders are generated.
    "motion/public/**",
    "motion/out/**",
  ]),
]);

export default eslintConfig;
