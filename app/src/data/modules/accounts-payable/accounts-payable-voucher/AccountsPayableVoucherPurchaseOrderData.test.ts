import assert from "node:assert/strict";
import test from "node:test";
import { createAccountsPayableVoucherInitialFormValues } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import {
  normalizeExpenseLineUpdate,
  syncAccountsPayableVoucherWithGeneratedAccountingEntries,
} from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherFormStateData";
import { createAccountsPayableVoucherPurchaseOrderLines } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherPurchaseOrderData";
import { createPurchaseOrderFormValues } from "@/app/src/data/modules/purchasing/purchase-order/PurchaseOrderData";
import type { AccountsPayableVoucherLookupAccount } from "@/app/src/types/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import { validateAccountsPayableVoucherForm } from "@/app/src/validations/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherValidation";

const account: AccountsPayableVoucherLookupAccount = {
  id: "expense-account",
  accountNumber: "5001",
  accountName: "Service Revenue",
  accountType: "Expenses",
  statementGroup: "Income Statement",
  statementSection: "Expenses",
  normalBalance: "Debit",
  accountCategory: "Detail",
  description: "",
  status: "Active",
};
const context = {
  accountOptions: [],
  taxCodes: [],
  defaultAccountIds: {
    inputTaxAccountId: "",
    outputTaxAccountId: "",
    deferredTaxAccountId: "",
    expandedWithholdingTaxAccountId: "",
    creditableWithholdingTaxAccountId: "",
    withholdingVatableTaxAccountId: "",
    finalWithholdingTaxAccountId: "",
  },
};
function purchaseOrder() {
  const defaults = createPurchaseOrderFormValues();
  return {
    ...defaults,
    id: "purchase-order",
    transNo: "PO-001",
    partyId: "supplier-id",
    vceCode: "SUP-001",
    vceName: "Supplier",
    accountingEntries: [],
    items: [1, 2].map((id) => ({
      ...defaults.items[0],
      id: String(id),
      itemName: "Service Revenue",
      quantity: 1,
      cost: 1000,
    })),
  };
}
function voucher() {
  return {
    ...createAccountsPayableVoucherInitialFormValues(),
    transactionNo: "APV-001",
    partyCode: "SUP-001",
    partyName: "Supplier",
    termId: "cash",
    terms: "Cash",
    creditAccountId: "payable-id",
    creditAccountCode: "2001",
    creditAccountTitle: "Accounts Payable",
    expenseLines: createAccountsPayableVoucherPurchaseOrderLines(purchaseOrder(), [account]),
  };
}

test("copied PO rows without journal entries resolve accounts and pass voucher validation", () => {
  const result = syncAccountsPayableVoucherWithGeneratedAccountingEntries(voucher(), context);
  assert.deepEqual(validateAccountsPayableVoucherForm(result), {});
  assert.equal(result.amount, 2000);
  assert.equal(result.expenseLines[0].expenseAccountId, account.id);
  assert.equal(result.expenseLines[0].partyId, "supplier-id");
  assert.equal(result.accountingEntries[0].accountId, account.id);
  assert.equal(result.accountingEntries.at(-1)?.accountId, "payable-id");
  assert.equal(
    result.accountingEntries.reduce((sum, row) => sum + row.debit - row.credit, 0),
    0,
  );
});

test("missing and ambiguous account matches set expenseType from item name and leave account code empty", () => {
  for (const accounts of [[], [account, { ...account, id: "other", accountNumber: "5002" }]]) {
    const rows = createAccountsPayableVoucherPurchaseOrderLines(purchaseOrder(), accounts);
    assert.equal(rows[0].expenseType, "Service Revenue");
    assert.equal(rows[0].expenseAccountCode, "");
    assert.equal(rows[0].particulars, "Service Revenue");
  }
});

test("each copied item resolves its own payable account", () => {
  const order = purchaseOrder();
  order.items[1].itemName = "Office Supplies";
  const other = { ...account, id: "supplies-id", accountNumber: "5002", accountName: "Office Supplies" };
  const rows = createAccountsPayableVoucherPurchaseOrderLines(order, [account, other]);
  assert.deepEqual(
    rows.map((row) => row.expenseAccountCode),
    ["5001", "5002"],
  );
});

test("editing a copied account or party clears the previous record ID", () => {
  const row = voucher().expenseLines[0];
  assert.equal(normalizeExpenseLineUpdate(row, "expenseAccountCode", "5002").expenseAccountId, undefined);
  assert.equal(normalizeExpenseLineUpdate(row, "partyCode", "SUP-002").partyId, undefined);
});

test("copied PO items populate ATC, EWT, VAT, and computed amounts correctly", () => {
  const order = purchaseOrder();
  order.items = [
    {
      ...order.items[0],
      cost: 1000,
      quantity: 1,
      atcCode: "WB 030",
      ewt: "3%",
      vatable: "True",
      vatInclusive: "False",
      vatAmount: 120,
    },
  ];

  const lines = createAccountsPayableVoucherPurchaseOrderLines(order, [account]);
  assert.equal(lines.length, 1);
  assert.equal(lines[0].ewt, "WB 030");
  assert.equal(lines[0].ewtPercent, 3);
  assert.equal(lines[0].ewtAmount, 30);
  assert.equal(lines[0].vat, "VAT-12");
  assert.equal(lines[0].vatPercent, 12);
  assert.equal(lines[0].vatAmount, 120);
  assert.equal(lines[0].amount, 1120);
  assert.equal(lines[0].netAmount, 1000);
  assert.equal(lines[0].totalAmountDue, 1090);
});

test("single-party APV summarizes Input VAT into a single debit entry", () => {
  const v = voucher();
  v.expenseLines = [
    {
      ...v.expenseLines[0],
      id: "line-1",
      amount: 1120,
      netAmount: 1000,
      vat: "VAT-12",
      vatPercent: 12,
      vatAmount: 120,
      partyName: "Supplier A",
      partyCode: "SUP-001",
    },
    {
      ...v.expenseLines[0],
      id: "line-2",
      amount: 2240,
      netAmount: 2000,
      vat: "VAT-12",
      vatPercent: 12,
      vatAmount: 240,
      partyName: "Supplier A",
      partyCode: "SUP-001",
    },
  ];

  const result = syncAccountsPayableVoucherWithGeneratedAccountingEntries(v, context);
  const vatEntries = result.accountingEntries.filter((e) => e.vatType === "Input VAT");
  assert.equal(vatEntries.length, 1);
  assert.equal(vatEntries[0].debit, 360);
  assert.equal(vatEntries[0].credit, 0);
  assert.equal(vatEntries[0].partyName, "Supplier A");
});

test("multi-party APV keeps separate Input VAT entries per party", () => {
  const v = voucher();
  v.expenseLines = [
    {
      ...v.expenseLines[0],
      id: "line-1",
      amount: 1120,
      netAmount: 1000,
      vat: "VAT-12",
      vatPercent: 12,
      vatAmount: 120,
      partyName: "Supplier A",
      partyCode: "SUP-001",
    },
    {
      ...v.expenseLines[0],
      id: "line-2",
      amount: 2240,
      netAmount: 2000,
      vat: "VAT-12",
      vatPercent: 12,
      vatAmount: 240,
      partyName: "Supplier B",
      partyCode: "SUP-002",
    },
  ];

  const result = syncAccountsPayableVoucherWithGeneratedAccountingEntries(v, context);
  const vatEntries = result.accountingEntries.filter((e) => e.vatType === "Input VAT");
  assert.equal(vatEntries.length, 2);
  assert.equal(vatEntries[0].debit, 120);
  assert.equal(vatEntries[0].partyName, "Supplier A");
  assert.equal(vatEntries[1].debit, 240);
  assert.equal(vatEntries[1].partyName, "Supplier B");
});
