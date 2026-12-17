import assert from "node:assert/strict";
import test from "node:test";
import { normalizeProjectImportBudget, normalizeProjectImportStatus } from "./ProjectMaintenanceImportNormalization.ts";

test("Project import keeps formatted budgets editable and defaults blank status to Active", () => {
  assert.equal(normalizeProjectImportBudget(" 1,234,567.89 "), "1234567.89");
  assert.equal(normalizeProjectImportStatus(""), "Active");
  assert.equal(normalizeProjectImportStatus("yes"), "Active");
  assert.equal(normalizeProjectImportStatus("0"), "Inactive");
  assert.equal(normalizeProjectImportStatus("unknown"), "unknown");
});
