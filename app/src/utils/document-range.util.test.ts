import assert from "node:assert/strict";
import test from "node:test";
import { generateDocumentRangeRemarks } from "./document-range.util";

test("generates a range for consecutive PCVs", () => {
  assert.equal(generateDocumentRangeRemarks(["PCV-000001", "PCV-000003", "PCV-000002", "PCV-000004"]), "PCV-000001 to PCV-000004");
});

test("generates multiple ranges for gaps", () => {
  assert.equal(
    generateDocumentRangeRemarks(["PCV-000001", "PCV-000002", "PCV-000004", "PCV-000005", "PCV-000006", "PCV-000007"]),
    "PCV-000001 to PCV-000002, PCV-000004 to PCV-000007",
  );
});

test("keeps isolated PCVs as single document numbers", () => {
  assert.equal(
    generateDocumentRangeRemarks(["PCV-000001", "PCV-000003", "PCV-000004", "PCV-000007", "PCV-000009", "PCV-000010", "PCV-000011"]),
    "PCV-000001, PCV-000003 to PCV-000004, PCV-000007, PCV-000009 to PCV-000011",
  );
});

test("handles single and two-document selections", () => {
  assert.equal(generateDocumentRangeRemarks(["PCV-000005"]), "PCV-000005");
  assert.equal(generateDocumentRangeRemarks(["PCV-000006", "PCV-000005"]), "PCV-000005 to PCV-000006");
});

test("sorts numerically and preserves leading zeros", () => {
  assert.equal(generateDocumentRangeRemarks(["PCV-000100", "PCV-000002", "PCV-000010"]), "PCV-000002, PCV-000010, PCV-000100");
});

test("deduplicates and ignores invalid document numbers", () => {
  assert.equal(
    generateDocumentRangeRemarks(["PCV-000002", "PCV-000001", "PCV-000002", null, undefined, "", "invalid"]),
    "PCV-000001 to PCV-000002",
  );
});

test("does not combine different document prefixes", () => {
  assert.equal(generateDocumentRangeRemarks(["DV-000001", "DV-000002", "PCV-000002"]), "DV-000001 to DV-000002, PCV-000002");
});

test("returns an empty string for an empty selection", () => {
  assert.equal(generateDocumentRangeRemarks([]), "");
});
