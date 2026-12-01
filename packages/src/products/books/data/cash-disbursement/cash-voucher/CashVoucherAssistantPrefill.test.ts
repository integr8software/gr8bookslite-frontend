import assert from "node:assert/strict";
import test from "node:test";
import { createCashVoucherAssistantExpenseLines } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-voucher/CashVoucherAssistantPrefillData";

test("CV rows carry the type, account, particulars, party, Responsibility Center and gross amount as debit", () => {
  const [entry, ...rest] = createCashVoucherAssistantExpenseLines(
    [
      { disbursementType: "Office Supplies", accountCode: "6100", accountName: "Office Supplies Expense", particulars: "Bond paper", amount: 1250.5 },
      { disbursementType: "", accountCode: "", accountName: "", particulars: "skipped", amount: 10 },
    ],
    { partyCode: "E-001", partyName: "Juan", responsibilityCenter: "Admin", responsibilityCenterId: "rc-1" },
  );

  assert.equal(rest.length, 0);
  assert.equal(entry.disbursementType, "Office Supplies");
  assert.equal(entry.accountCode, "6100");
  assert.equal(entry.particulars, "Bond paper");
  assert.equal(entry.partyName, "Juan");
  assert.equal(entry.responsibilityCenter, "Admin");
  assert.equal(entry.responsibilityCenterId, "rc-1");
  assert.equal(entry.taxDetails.responsibilityCenter, "Admin");
  assert.equal(entry.taxDetails.grossAmount, 1250.5);
  assert.equal(entry.debit, 1250.5);
  assert.equal(entry.credit, 0);
});
