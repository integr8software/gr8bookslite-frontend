import assert from "node:assert/strict";
import test from "node:test";
import { matchVoucherImportType } from "./VoucherImportTypeMatchData.ts";

const types = [
  { id: "rent", disbursementTypeName: "Office Rental Expense", accountCode: "6101" },
  { id: "supplies", disbursementTypeName: "Office Supplies Expense", accountCode: "6102" },
];

test("exact maintenance name, id, code, and unique shortened name resolve without a dropdown", () => {
  for (const value of ["Office Rental Expense", "office-rental expense", "rent", "6101", "Office Rental"]) {
    const result = matchVoucherImportType(value, types);
    assert.equal(result.match?.id, "rent");
    assert.equal(result.suggestions.length, 0);
  }
});

test("related, ambiguous, and unmatched values require a maintenance selection", () => {
  assert.deepEqual(matchVoucherImportType("Office", types).suggestions.map((item) => item.id), ["rent", "supplies"]);
  assert.deepEqual(matchVoucherImportType("Renta", types).suggestions.map((item) => item.id), ["rent"]);
  assert.equal(matchVoucherImportType("Renta", types).match, undefined);
  assert.deepEqual(matchVoucherImportType("Offic Rentl", types).suggestions.map((item) => item.id), ["rent"]);
  assert.equal(matchVoucherImportType("Offic Rentl", types).match, undefined);
  assert.deepEqual(matchVoucherImportType("Unknown", types).suggestions.map((item) => item.id), ["rent", "supplies"]);
  assert.equal(matchVoucherImportType("Unknown", types, "supplies").match?.id, "supplies");
});

test("ranks close words ahead of generic shared words", () => {
  const options = [
    ...Array.from({ length: 12 }, (_, index) => ({ id: `other-${index}`, disbursementTypeName: `Office Service ${index} Expense` })),
    { id: "rent", disbursementTypeName: "Office Rental Expense" },
  ];
  const result = matchVoucherImportType("Office Rentl Expense", options);
  assert.equal(result.match, undefined);
  assert.equal(result.suggestions[0]?.id, "rent");
  assert.equal(matchVoucherImportType("Office Rentl Expense", options, "rent").match?.id, "rent");
  assert.deepEqual(matchVoucherImportType("Ofice Supplis Expens", types).suggestions.map((item) => item.id), ["supplies"]);
  assert.equal(matchVoucherImportType("Expense", options).suggestions.length, options.length);
});

test("duplicate exact titles require explicit selection", () => {
  const options = [{ id: "one", disbursementTypeName: "Travel Expense" }, { id: "two", disbursementTypeName: "Travel Expense" }];
  assert.equal(matchVoucherImportType("Travel Expense", options).match, undefined);
  assert.equal(matchVoucherImportType("Travel Expense", options, "two").match?.id, "two");
});
