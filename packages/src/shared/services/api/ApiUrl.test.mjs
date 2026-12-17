import assert from "node:assert/strict";
import test from "node:test";
import { BuildApiUrl } from "./ApiUrl.ts";

test("versioned proxy requests do not duplicate the configured API prefix", () => {
  const previous = process.env.NEXT_PUBLIC_API_BASE_URL;
  try {
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://localhost:3000/api/v1";
    assert.equal(
      BuildApiUrl("/api/v1/financial-setup/chart-of-accounts/import/replace"),
      "http://localhost:3000/api/v1/financial-setup/chart-of-accounts/import/replace",
    );
    assert.equal(BuildApiUrl("/users/me"), "http://localhost:3000/api/v1/users/me");
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://localhost:3000";
    assert.equal(
      BuildApiUrl("/api/v1/financial-setup/chart-of-accounts/import/replace"),
      "http://localhost:3000/api/v1/financial-setup/chart-of-accounts/import/replace",
    );
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_API_BASE_URL;
    else process.env.NEXT_PUBLIC_API_BASE_URL = previous;
  }
});
