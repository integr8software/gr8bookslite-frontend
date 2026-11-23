import assert from "node:assert/strict";
import test from "node:test";
import {
  createAssistantApvLineDraft,
  formatAssistantApvLines,
  getActiveAssistantApvAccounts,
} from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantApvLineData";
import {
  parseAssistantGrossAmount,
  validateAssistantApvForm,
  validateAssistantApvLineDrafts,
} from "@gr8books/frontend/shared/validations/ai-assistant/AiAssistantApvValidation";
import type { AccountsPayableVoucherLookupAccount } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";

function account(id: string, accountNumber: string, accountName: string, status: "Active" | "Inactive" = "Active") {
  return {
    id,
    accountNumber,
    accountName,
    accountType: "Expenses",
    statementGroup: "",
    statementSection: "",
    normalBalance: "Debit",
    accountCategory: "",
    description: "",
    status,
  } satisfies AccountsPayableVoucherLookupAccount;
}

function draft(overrides: Partial<ReturnType<typeof createAssistantApvLineDraft>>) {
  return { ...createAssistantApvLineDraft(), ...overrides };
}

test("offers only active accounts", () => {
  const officeSupplies = account("1", "6101", "Office Supplies");
  assert.deepEqual(getActiveAssistantApvAccounts([officeSupplies, account("3", "6199", "Old Supplies", "Inactive")]), [officeSupplies]);
});

test("parses a positive gross amount with currency marks and separators", () => {
  assert.equal(parseAssistantGrossAmount("₱1,250.50"), 1250.5);
  assert.equal(parseAssistantGrossAmount("PHP 300"), 300);
  assert.equal(parseAssistantGrossAmount("12.345"), 12.35);
  assert.equal(parseAssistantGrossAmount("0"), null);
  assert.equal(parseAssistantGrossAmount("-5"), null);
  assert.equal(parseAssistantGrossAmount("abc"), null);
  assert.equal(parseAssistantGrossAmount(""), null);
});

test("turns complete draft rows into APV lines and skips blank rows", () => {
  const result = validateAssistantApvLineDrafts([
    draft({ accountId: "1", accountCode: "6101", accountName: "Office Supplies", particulars: " Bond paper ", amount: "1,250" }),
    draft({}),
    draft({ accountId: "2", accountCode: "6102", accountName: "Utilities Expense", particulars: "Electricity", amount: "300.5" }),
  ]);

  assert.deepEqual(result, {
    lines: [
      { accountId: "1", accountCode: "6101", accountName: "Office Supplies", particulars: "Bond paper", amount: 1250 },
      { accountId: "2", accountCode: "6102", accountName: "Utilities Expense", particulars: "Electricity", amount: 300.5 },
    ],
    error: "",
  });
});

test("names the first incomplete row", () => {
  assert.equal(
    validateAssistantApvLineDrafts([draft({ accountId: "1", accountCode: "6101", accountName: "Office Supplies", amount: "100" })]).error,
    "Line 1: enter the Particulars.",
  );
  assert.equal(validateAssistantApvLineDrafts([draft({ particulars: "Bond paper", amount: "100" })]).error, "Line 1: choose the Account / Allocation.");
  assert.equal(
    validateAssistantApvLineDrafts([draft({ accountId: "1", accountCode: "6101", accountName: "Office Supplies", particulars: "Bond paper", amount: "0" })]).error,
    "Line 1: enter a Gross Amount greater than zero.",
  );
});

test("requires the Party Name before the lines", () => {
  const lines = [draft({ accountId: "1", accountCode: "6101", accountName: "Office Supplies", particulars: "Bond paper", amount: "100" })];

  assert.equal(validateAssistantApvForm({ partyCode: " ", drafts: lines }).error, "Choose the Party Name.");
  assert.deepEqual(validateAssistantApvForm({ partyCode: "V-001", drafts: lines }), {
    lines: [{ accountId: "1", accountCode: "6101", accountName: "Office Supplies", particulars: "Bond paper", amount: 100 }],
    error: "",
  });
});

test("requires at least one line", () => {
  assert.equal(validateAssistantApvLineDrafts([draft({})]).error, "Add at least one expense line.");
});

test("summarizes APV lines with a total", () => {
  const summary = formatAssistantApvLines([
    { accountId: "1", accountCode: "6101", accountName: "Office Supplies", particulars: "Bond paper", amount: 1250 },
    { accountId: "2", accountCode: "6102", accountName: "Utilities Expense", particulars: "Electricity", amount: 3000.5 },
  ]);

  assert.match(summary, /1\. 6101 · Office Supplies — Bond paper — 1,250\.00/);
  assert.match(summary, /2\. 6102 · Utilities Expense — Electricity — 3,000\.50/);
  assert.match(summary, /Total gross amount: 4,250\.50/);
});
