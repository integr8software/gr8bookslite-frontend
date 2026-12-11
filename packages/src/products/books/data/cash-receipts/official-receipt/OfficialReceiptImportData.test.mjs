import assert from "node:assert/strict";
import test from "node:test";
import { matchOfficialReceiptImportValue, parseOfficialReceiptDelimitedRows, parseOfficialReceiptImportAmount, suggestOfficialReceiptImportMapping } from "./OfficialReceiptImportData.ts";

test("maps collection receipt columns including shortened and close headers", () => {
  assert.deepEqual(suggestOfficialReceiptImportMapping(["Name", "Coll Typ", "Gross Amt", "Resp Ctr", "Partic", "Ref No"]), {
    collectionType: 1, party: 0, amount: 2, responsibilityCenter: 3, particulars: 4, reference: 5,
  });
  assert.deepEqual(suggestOfficialReceiptImportMapping(["Customer Name", "Collection Category", "Receipt Amount", "Cost Centre"]), {
    collectionType: 1, party: 0, amount: 2, responsibilityCenter: 3, particulars: -1, reference: -1,
  });
});

test("finds exact, unique, and ambiguous maintenance matches", () => {
  const options = [{ name: "Office Rental", value: "Office Rental", label: "COL-01" }, { name: "Office Supplies", value: "Office Supplies", label: "COL-02" }];
  assert.deepEqual(matchOfficialReceiptImportValue("COL-01", options).map((item) => item.value), ["Office Rental"]);
  assert.deepEqual(matchOfficialReceiptImportValue("Office Rent", options).map((item) => item.value), ["Office Rental"]);
  assert.equal(matchOfficialReceiptImportValue("Office", options).length, 2);
  assert.deepEqual(matchOfficialReceiptImportValue("Unknown", options), []);
});

test("reads quoted CSV and validates receipt amounts", () => {
  assert.deepEqual(parseOfficialReceiptDelimitedRows('Collection Type,Party Name,Gross Receipt\n"Rent","Acme, Inc.","1,000"'), [["Collection Type", "Party Name", "Gross Receipt"], ["Rent", "Acme, Inc.", "1,000"]]);
  assert.equal(parseOfficialReceiptImportAmount("₱1,250.50"), 1250.5);
  assert.ok(Number.isNaN(parseOfficialReceiptImportAmount("")));
});
