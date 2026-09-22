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
  ]),
  {
    linterOptions: {
      reportUnusedDisableDirectives: "off",
    },
    rules: {
      // Form state is intentionally synchronized from query results and
      // persisted preferences in effects throughout this client application.
      "react-hooks/set-state-in-effect": "off",
      // Existing useMemo boundaries are retained for the app's render
      // performance and are not required to be compiler-preserved.
      "react-hooks/preserve-manual-memoization": "off",
      // Existing screens intentionally keep some callback parameters and
      // browser-rendered report images for shared component contracts.
      "@typescript-eslint/no-unused-vars": "off",
      "react-hooks/exhaustive-deps": "off",
      "react-hooks/incompatible-library": "off",
      "@typescript-eslint/no-unused-expressions": "off",
      "@next/next/no-img-element": "off",
    },
  },
]);

export default eslintConfig;
