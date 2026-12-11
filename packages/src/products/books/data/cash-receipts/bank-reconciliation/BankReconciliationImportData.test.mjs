import assert from "node:assert/strict";
import test from "node:test";
import { emptyBankReconciliationImportMapping, parseBankReconciliationImportRows, positionalBankReconciliationImportMapping, previewBankReconciliationImportRows, suggestBankReconciliationImportMapping } from "./BankReconciliationImportData.ts";

test("maps the deposit grid and validates imported rows", () => {
  const rows = parseBankReconciliationImportRows("AppDate,VCEName,RefType,TransNo,Remarks,Amount,Transacted\n2026-11-30,Acme,CR,CR-12,November deposit,1250.00,Yes");
  const mapping = suggestBankReconciliationImportMapping(rows[0]);
  const preview = previewBankReconciliationImportRows(rows, mapping, true, "deposit", []);
  assert.equal(mapping.amount, 5);
  assert.equal(preview[0].error, "");
  assert.equal(preview[0].item?.amount, 1250);
  assert.equal(preview[0].item?.itemType, "deposit");
});

test("rejects duplicate transactions and invalid amounts", () => {
  const rows = parseBankReconciliationImportRows("2026-11-30\tAcme\tCV\tCV-12\tCHK-1\tPayment\t1250\tYes\n2026-11-30\tAcme\tCV\tCV-12\tCHK-1\tPayment\t1250\tYes\n2026-11-30\tAcme\tCV\tCV-13\tCHK-2\tPayment\t-1\tYes");
  const mapping = Object.fromEntries(Object.keys(emptyBankReconciliationImportMapping()).map((field, index) => [field, index]));
  const preview = previewBankReconciliationImportRows(rows, mapping, false, "check", []);
  assert.equal(preview[0].error, "");
  assert.match(preview[1].error, /already in/);
  assert.match(preview[2].error, /greater than zero/);
});

test("headerless deposit rows follow the visible grid without CheckNo", () => {
  const rows = parseBankReconciliationImportRows("2026-11-30\tAcme\tCR\tCR-14\tDeposit\t500\tYes");
  const mapping = positionalBankReconciliationImportMapping("deposit");
  const preview = previewBankReconciliationImportRows(rows, mapping, false, "deposit", []);
  assert.equal(mapping.checkNo, -1);
  assert.equal(preview[0].item?.remarks, "Deposit");
  assert.equal(preview[0].item?.amount, 500);
});
