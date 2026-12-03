import assert from "node:assert/strict";
import test from "node:test";
import { isoToManilaInput, manilaInputToIso } from "@gr8books/frontend/shared/utils/manila-datetime.util";

test("Manila datetime-local converts to and from ISO UTC", () => {
  assert.equal(manilaInputToIso("2026-12-01T09:00"), "2026-12-01T01:00:00.000Z");
  assert.equal(isoToManilaInput("2026-12-01T01:00:00.000Z"), "2026-12-01T09:00");
  assert.equal(manilaInputToIso("2026-12-01T05:30"), "2026-11-30T21:30:00.000Z");
  assert.equal(manilaInputToIso(""), null);
  assert.equal(isoToManilaInput(null), "");
});
