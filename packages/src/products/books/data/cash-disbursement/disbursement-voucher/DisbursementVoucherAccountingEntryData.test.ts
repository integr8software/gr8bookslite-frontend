import assert from "node:assert/strict";
import test from "node:test";
import {
  createAutomaticAccountingEntries,
  isGeneratedEwtEntry,
  isGeneratedVatEntry,
  isPaymentCreditEntry,
} from "./DisbursementVoucherAccountingEntryData";
import { createBlankDisbursementLineEntry, createTaxDetails } from "./DisbursementVoucherData";
import type { DisbursementLineEntry } from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";

function createMockExpenseEntry(params: {
  id: string;
  grossAmount: number;
  vatAmount?: number;
  vatCode?: string;
  vatPercent?: number;
  atcAmount?: number;
  atcCode?: string;
  atcPercent?: number;
  credit?: number;
  debit?: number;
}): DisbursementLineEntry {
  const {
    id,
    grossAmount,
    vatAmount = 0,
    vatCode = "",
    vatPercent = 0,
    atcAmount = 0,
    atcCode = "",
    atcPercent = 0,
    credit = 0,
    debit = 0,
  } = params;
  const netAmount = grossAmount - vatAmount;
  const disburseAmount = grossAmount - atcAmount;

  return {
    ...createBlankDisbursementLineEntry(),
    id,
    accountCode: "50101010",
    accountName: "Office Supplies Expense",
    credit,
    debit: debit || netAmount,
    partyCode: "SUP-001",
    partyName: "Supplier A",
    refId: "REF-123",
    responsibilityCenter: "RC-01",
    taxDetails: {
      ...createTaxDetails(grossAmount, "0%"),
      amount: disburseAmount,
      atcAmount,
      atcCode,
      atcPercent,
      grossAmount,
      netAmount,
      refId: "REF-123",
      responsibilityCenter: "RC-01",
      vatAmount,
      vatCode,
      vatPercent,
      vatType: vatCode,
    },
    vatType: vatCode,
    atcCode,
  };
}

test("createAutomaticAccountingEntries finds atcCode from line with EWT even if line 1 has no EWT", () => {
  const line1 = createMockExpenseEntry({
    id: "line-1",
    grossAmount: 1000,
    vatAmount: 0,
    atcAmount: 0,
    atcCode: "",
  });
  const line2 = createMockExpenseEntry({
    id: "line-2",
    grossAmount: 2000,
    vatAmount: 214.29,
    vatCode: "IV-12",
    vatPercent: 12,
    atcAmount: 35.71,
    atcCode: "WI158",
    atcPercent: 2,
  });

  const withholdingTaxAccountsByCode = {
    WI158: {
      accountCode: "20102020",
      accountName: "Withholding Tax - Expanded",
    },
  };

  const inputVatAccountsByTaxCode = {
    "IV-12": {
      accountCode: "10104010",
      accountName: "Input Tax - Goods",
    },
  };

  const entries = createAutomaticAccountingEntries([line1, line2], {
    paymentMethod: "Cash",
    withholdingTaxAccountsByCode,
    inputVatAccountsByTaxCode,
  });

  const ewtEntry = entries.find(isGeneratedEwtEntry);
  assert.ok(ewtEntry, "EWT entry should be generated");
  assert.equal(ewtEntry.accountCode, "20102020");
  assert.equal(ewtEntry.accountName, "Withholding Tax - Expanded");
  assert.equal(ewtEntry.atcCode, "WI158");
  assert.equal(ewtEntry.credit, 35.71);

  const vatEntry = entries.find(isGeneratedVatEntry);
  assert.ok(vatEntry, "VAT entry should be generated");
  assert.equal(vatEntry.accountCode, "10104010");
  assert.equal(vatEntry.accountName, "Input Tax - Goods");
  assert.equal(vatEntry.debit, 214.29);
});

test("createAutomaticAccountingEntries preserves existing generated account codes if option maps are empty", () => {
  const line1 = createMockExpenseEntry({
    id: "line-1",
    grossAmount: 1120,
    vatAmount: 120,
    vatCode: "IV-12",
    vatPercent: 12,
    atcAmount: 20,
    atcCode: "WI158",
    atcPercent: 2,
  });

  const existingVatEntry: DisbursementLineEntry = {
    ...createBlankDisbursementLineEntry(),
    id: "auto-input-vat-current",
    accountCode: "10104010",
    accountName: "Input Tax",
  };

  const existingEwtEntry: DisbursementLineEntry = {
    ...createBlankDisbursementLineEntry(),
    id: "auto-ewt-current",
    accountCode: "20102020",
    accountName: "Withholding Tax Payable",
  };

  const existingCreditEntry: DisbursementLineEntry = {
    ...createBlankDisbursementLineEntry(),
    id: "auto-credit-current",
    accountCode: "10101010",
    accountName: "Cash on Hand",
  };

  const entries = createAutomaticAccountingEntries(
    [line1, existingVatEntry, existingEwtEntry, existingCreditEntry],
    {
      paymentMethod: "Cash",
      isCashPayment: true,
      withholdingTaxAccountsByCode: {},
      inputVatAccountsByTaxCode: {},
    },
  );

  const vatEntry = entries.find(isGeneratedVatEntry);
  assert.ok(vatEntry);
  assert.equal(vatEntry.accountCode, "10104010");
  assert.equal(vatEntry.accountName, "Input Tax");

  const ewtEntry = entries.find(isGeneratedEwtEntry);
  assert.ok(ewtEntry);
  assert.equal(ewtEntry.accountCode, "20102020");
  assert.equal(ewtEntry.accountName, "Withholding Tax Payable");

  const creditEntry = entries.find(isPaymentCreditEntry);
  assert.ok(creditEntry);
  assert.equal(creditEntry.accountCode, "10101010");
  assert.equal(creditEntry.accountName, "Cash on Hand");
});

test("createAutomaticAccountingEntries preserves manual credit line entries", () => {
  const line1 = createMockExpenseEntry({
    id: "line-1",
    grossAmount: 1000,
    vatAmount: 0,
    atcAmount: 0,
  });
  const creditAdjustmentLine: DisbursementLineEntry = {
    ...createBlankDisbursementLineEntry(),
    id: "line-adj",
    accountCode: "50101020",
    accountName: "Purchase Discount",
    credit: 100,
    debit: 0,
    taxDetails: {
      ...createTaxDetails(0, "0%"),
    },
  };

  const entries = createAutomaticAccountingEntries([line1, creditAdjustmentLine], {
    paymentMethod: "Cash",
  });

  const adjEntry = entries.find((e) => e.id === "line-adj");
  assert.ok(adjEntry);
  assert.equal(adjEntry.credit, 100);
  assert.equal(adjEntry.debit, 0);
});
