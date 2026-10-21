import { defineConfig } from "orval";

export default defineConfig({
  gr8BooksLite: {
    input: {
      target: "../gr8bookslite-backend/openapi.json",
    },
    output: {
      target: "packages/shared/src/generated/api",
      mode: "tags-split",
      client: "react-query",
      httpClient: "axios",
      clean: true,
      override: {
        mutator: {
          path: "./packages/shared/src/services/api/OrvalApiClient.ts",
          name: "OrvalApiClient",
        },
      },
    },
  },
});
