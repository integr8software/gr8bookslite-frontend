import assert from "node:assert/strict";
import test from "node:test";
import { createDisbursementVoucherAssistantExpenseLines } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherAssistantPrefillData";
import {
  applyAssistantDvDisbursementType,
  createAssistantDvLineDraft,
  formatAssistantDvLines,
} from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantDvLineData";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import { validateAssistantDvLineDrafts } from "@gr8books/frontend/shared/validations/ai-assistant/AiAssistantDvValidation";

const officeSupplies: ModuleChartAccount = {
  accountCategory: "DISBURSEMENT",
  accountName: "Office Supplies",
  accountNumber: "6100",
  accountType: "DISBURSEMENT",
  accountTitle: "Office Supplies Expense",
  description: "Office Supplies Expense",
  id: "coa-1",
  normalBalance: "Debit",
  statementGroup: "Income Statement",
  statementSection: "DISBURSEMENT",
  status: "Active",
};

test("choosing a Disbursement Type sets the type name and the account it posts to", () => {
  const draft = applyAssistantDvDisbursementType(createAssistantDvLineDraft(), officeSupplies);
  assert.equal(draft.disbursementType, "Office Supplies");
  assert.equal(draft.accountCode, "6100");
  assert.equal(draft.accountName, "Office Supplies Expense");

  const cleared = applyAssistantDvDisbursementType(draft, null);
  assert.equal(cleared.disbursementType, "");
  assert.equal(cleared.accountCode, "");
});

test("DV lines need a Disbursement Type, Particulars and a positive Gross Amount; blank rows are skipped", () => {
  const blank = createAssistantDvLineDraft();
  const filled = { ...applyAssistantDvDisbursementType(createAssistantDvLineDraft(), officeSupplies), particulars: "Bond paper", amount: "₱1,250.50" };

  const ok = validateAssistantDvLineDrafts([blank, filled]);
  assert.equal(ok.error, "");
  assert.deepEqual(ok.lines, [
    { disbursementType: "Office Supplies", accountCode: "6100", accountName: "Office Supplies Expense", particulars: "Bond paper", amount: 1250.5 },
  ]);

  assert.equal(validateAssistantDvLineDrafts([{ ...filled, disbursementType: "" }]).error, "Line 1: choose the Disbursement Type.");
  assert.equal(validateAssistantDvLineDrafts([{ ...filled, particulars: " " }]).error, "Line 1: enter the Particulars.");
  assert.equal(validateAssistantDvLineDrafts([{ ...filled, amount: "0" }]).error, "Line 1: enter a Gross Amount greater than zero.");
  assert.equal(validateAssistantDvLineDrafts([blank]).error, "Add at least one detail line.");
});

test("chat summary lists each line and the total", () => {
  const text = formatAssistantDvLines([
    { disbursementType: "Office Supplies", accountCode: "6100", accountName: "x", particulars: "Bond paper", amount: 1000 },
    { disbursementType: "Fuel", accountCode: "6200", accountName: "y", particulars: "Gas", amount: 250.5 },
  ]);
  assert.match(text, /1\. Office Supplies — Bond paper — 1,000\.00/);
  assert.match(text, /Total gross amount: 1,250\.50/);
});

test("DV form rows carry the type, account, particulars, party, Responsibility Center and gross amount as debit", () => {
  const [entry] = createDisbursementVoucherAssistantExpenseLines(
    [{ disbursementType: "Office Supplies", accountCode: "6100", accountName: "Office Supplies Expense", particulars: "Bond paper", amount: 1250.5 }],
    { partyCode: "V-001", partyName: "Acme", responsibilityCenter: "Admin", responsibilityCenterId: "rc-1" },
  );

  assert.equal(entry.disbursementType, "Office Supplies");
  assert.equal(entry.accountCode, "6100");
  assert.equal(entry.accountName, "Office Supplies Expense");
  assert.equal(entry.particulars, "Bond paper");
  assert.equal(entry.partyName, "Acme");
  assert.equal(entry.responsibilityCenter, "Admin");
  assert.equal(entry.responsibilityCenterId, "rc-1");
  assert.equal(entry.taxDetails.responsibilityCenter, "Admin");
  assert.equal(entry.taxDetails.grossAmount, 1250.5);
  assert.equal(entry.debit, 1250.5);
  assert.equal(entry.credit, 0);
});
