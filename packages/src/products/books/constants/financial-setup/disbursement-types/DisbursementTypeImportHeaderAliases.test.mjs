import assert from "node:assert/strict";
import test from "node:test";
import { suggestImportHeaderMapping } from "../../../../../shared/data/imports/ImportHeaderMappingCore.ts";
import { DisbursementTypeImportHeaderAliases, getDisbursementTypeImportHeaderField } from "./DisbursementTypeImportHeaderAliases.ts";

test("disbursement type aliases map exact and shortened spreadsheet headers", () => {
  const fields = ["Disbursement Type Name", "Account Code", "Account Title", "Description", "Status"];
  assert.deepEqual(suggestImportHeaderMapping(["Expense Type", "Acct Code", "Account Name", "Remarks", "Active Status"], fields, DisbursementTypeImportHeaderAliases), fields);
  assert.deepEqual(suggestImportHeaderMapping(fields, fields, DisbursementTypeImportHeaderAliases), fields);
});

test("preview parser recognizes canonical and alias headers", () => {
  assert.equal(getDisbursementTypeImportHeaderField("Disbursement Type Name"), "disbursementTypeName");
  assert.equal(getDisbursementTypeImportHeaderField("Expense/Disbursement Type Name"), "disbursementTypeName");
  assert.equal(getDisbursementTypeImportHeaderField("Notes"), "description");
  assert.equal(getDisbursementTypeImportHeaderField("Acct Code"), "accountCode");
  assert.equal(getDisbursementTypeImportHeaderField("Account Name"), "accountTitle");
  assert.equal(getDisbursementTypeImportHeaderField("Active Status"), "status");
  assert.equal(getDisbursementTypeImportHeaderField("Office Supplies"), null);
});
