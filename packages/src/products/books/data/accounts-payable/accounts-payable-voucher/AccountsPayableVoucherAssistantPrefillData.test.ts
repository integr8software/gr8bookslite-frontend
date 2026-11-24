import assert from "node:assert/strict";
import test from "node:test";
import { createAccountsPayableVoucherAssistantExpenseLines } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherAssistantPrefillData";

test("maps assistant lines to APV expense lines with account, particulars and gross amount", () => {
  const lines = createAccountsPayableVoucherAssistantExpenseLines([
    { accountId: "11", accountCode: "6101", accountName: "Office Supplies", particulars: "Bond paper", amount: 1250 },
    { accountCode: "6102", accountName: "Utilities Expense", particulars: "Electricity", amount: 300.5 },
  ]);

  assert.equal(lines.length, 2);
  assert.deepEqual(
    lines.map((line) => [line.lineNumber, line.expenseAccountId, line.expenseAccountCode, line.expenseType, line.particulars, line.amount, line.enteredAmount]),
    [
      [1, "11", "6101", "Office Supplies", "Bond paper", 1250, 1250],
      [2, undefined, "6102", "Utilities Expense", "Electricity", 300.5, 300.5],
    ],
  );
  assert.equal(lines[0].totalAmountDue, 1250);
  assert.equal(lines[0].netAmount, 1250);
});

test("ignores lines without an account or a positive amount", () => {
  const lines = createAccountsPayableVoucherAssistantExpenseLines([
    { accountCode: "", accountName: "", particulars: "No account", amount: 10 },
    { accountCode: "6101", accountName: "Office Supplies", particulars: "Zero", amount: 0 },
  ]);

  assert.deepEqual(lines, []);
});
