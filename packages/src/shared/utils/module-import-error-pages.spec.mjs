import assert from "node:assert/strict";
import test from "node:test";
import { getModuleImportErrorPages } from "./module-import.util.ts";

test("marks every page containing an invalid row, including pages outside the visible pagination window", () => {
  const rows = Array.from({ length: 142 }, (_, index) => ({
    invalid: [0, 19, 20, 141].includes(index),
    warning: index === 40,
  }));

  assert.deepEqual(getModuleImportErrorPages(rows, 20, (row) => row.invalid), [
    { page: 1, errorCount: 2 }, { page: 2, errorCount: 1 }, { page: 8, errorCount: 1 },
  ]);
  rows[0].invalid = false;
  rows[19].invalid = false;
  assert.deepEqual(getModuleImportErrorPages(rows, 20, (row) => row.invalid), [
    { page: 2, errorCount: 1 }, { page: 8, errorCount: 1 },
  ]);
});

test("uses displayed row order and allows module-specific exclusions", () => {
  const rows = [{ invalid: true, excluded: true }, { invalid: false }, { invalid: true }, { invalid: true }];
  const hasErrors = (row) => row.invalid && !row.excluded;
  assert.deepEqual(getModuleImportErrorPages(rows, 2, hasErrors), [{ page: 2, errorCount: 2 }]);
  assert.deepEqual(getModuleImportErrorPages(rows.filter(hasErrors), 2, hasErrors), [{ page: 1, errorCount: 2 }]);
  assert.deepEqual(getModuleImportErrorPages([], 20, hasErrors), []);
});
