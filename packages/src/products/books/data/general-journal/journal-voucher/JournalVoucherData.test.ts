import assert from "node:assert/strict";
import test from "node:test";
import {
  createJournalVoucherLine,
  getJournalVoucherTotals,
  JournalVoucherEmployeePayableLineId,
  reconcileJournalVoucherAdvance,
} from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";

const advance = createJournalVoucherLine(1, {
  id: "advance",
  accountCode: "1010103004",
  accountTitle: "Advances to Employees",
  partyCode: "EMPLOYEE",
  credit: 2000,
});

test("VAT-inclusive expenses with WHT clear the net amount against the advance", () => {
  const amounts = [
    { debit: 892.86 },
    { debit: 107.14 },
    { debit: 758.93 },
    { debit: 91.07 },
    { debit: 133.93 },
    { debit: 16.07 },
    { credit: 8.93 },
    { credit: 7.59 },
    { credit: 2.68 },
  ];
  const expenses = amounts.map((amount, index) => createJournalVoucherLine(index + 2, {
    id: `expense-${index}`,
    ...amount,
  }));
  const lines = reconcileJournalVoucherAdvance([advance, ...expenses], advance);

  assert.equal(lines.find((line) => line.id === advance.id)?.credit, 1980.8);
  assert.equal(lines.some((line) => line.id === JournalVoucherEmployeePayableLineId), false);
  assert.deepEqual(getJournalVoucherTotals(lines), {
    totalDebit: 2000,
    totalCredit: 2000,
    variance: 0,
    isBalanced: true,
  });
  assert.deepEqual(lines.filter((line) => line.id !== advance.id), expenses);
  assert.equal(advance.credit, 2000);
  assert.deepEqual(reconcileJournalVoucherAdvance(lines, advance), lines);
});

test("expenses below or equal to the advance clear only the amount spent", () => {
  for (const amount of [1500, 2000]) {
    const expense = createJournalVoucherLine(2, { id: "expense", debit: amount });
    const lines = reconcileJournalVoucherAdvance([advance, expense], advance);

    assert.equal(lines.find((line) => line.id === advance.id)?.credit, amount);
    assert.equal(lines.some((line) => line.id === JournalVoucherEmployeePayableLineId), false);
    assert.equal(getJournalVoucherTotals(lines).isBalanced, true);
  }
});

test("expenses above the advance generate employee payable after withholding", () => {
  const expenses = [
    createJournalVoucherLine(2, { id: "expense", debit: 2500 }),
    createJournalVoucherLine(3, { id: "withholding", credit: 25 }),
  ];
  const payableAccount = { accountCode: "EMP-PAYABLE", accountTitle: "Employee Payable" };
  const lines = reconcileJournalVoucherAdvance([advance, ...expenses], advance, payableAccount);
  const payable = lines.find((line) => line.id === JournalVoucherEmployeePayableLineId);

  assert.equal(lines.find((line) => line.id === advance.id)?.credit, 2000);
  assert.equal(payable?.credit, 475);
  assert.equal(payable?.accountCode, payableAccount.accountCode);
  assert.equal(getJournalVoucherTotals(lines).isBalanced, true);
  assert.deepEqual(reconcileJournalVoucherAdvance(lines, advance, payableAccount), lines);
});
