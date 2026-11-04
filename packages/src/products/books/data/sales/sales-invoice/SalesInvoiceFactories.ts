import {
  calculateSalesInvoiceTotals,
  getSalesInvoiceItemAmounts,
  recalculateSalesInvoiceLineItem,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";
import { normalizeSalesInvoiceStatus } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceStatusData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
  SalesInvoiceAccountEntry,
  SalesInvoiceFormValues,
  SalesInvoiceLineItem,
  SalesInvoiceRecord,
} from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";

export function createBlankSalesInvoiceLineItem(overrides: Partial<SalesInvoiceLineItem> = {}): SalesInvoiceLineItem {
  return {
    id: `si-line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    itemId: "",
    amountDue: "0.00",
    barcode: "",
    discount: "0.00",
    ewtAmount: "0.00",
    ewtType: "0.00",
    itemCode: "",
    name: "",
    price: "0.0000",
    quantity: "1.0000",
    refNo: "",
    resCenter: "",
    returnQuantity: "0.0000",
    totalSales: "0.00",
    uom: "",
    vatable: "False",
    vatAmount: "0.00",
    vatInc: "False",
    vatRate: "12.00",
    vatType: "",
    withEwt: "False",
    ...overrides,
  };
}

export function createBlankSalesInvoiceAccountEntry(overrides: Partial<SalesInvoiceAccountEntry> = {}): SalesInvoiceAccountEntry {
  return {
    id: `si-account-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    accountCode: "",
    accountTitle: "",
    debit: "0.00",
    credit: "0.00",
    ...overrides,
  };
}

export function resolveSalesInvoiceAccountEntries(
  entries: SalesInvoiceAccountEntry[],
  accounts: Pick<SalesInvoiceAccountEntry, "accountCode" | "accountTitle">[],
): SalesInvoiceAccountEntry[] {
  const byCode = new Map(accounts.map((account) => [account.accountCode.trim(), account]));
  const byTitle = new Map<string, typeof accounts>();
  accounts.forEach((account) => {
    const title = account.accountTitle.trim().toLowerCase();
    byTitle.set(title, [...(byTitle.get(title) ?? []), account]);
  });

  return entries.map((entry) => {
    const code = entry.accountCode.trim();
    const title = entry.accountTitle.trim();
    const titleMatches = byTitle.get(title.toLowerCase()) ?? [];
    const account = (code && byCode.get(code)) || (!code && byCode.get(title)) || (!code && titleMatches.length === 1 && titleMatches[0]);
    if (!account || (entry.accountCode === account.accountCode && entry.accountTitle === account.accountTitle)) return entry;
    return { ...entry, accountCode: account.accountCode, accountTitle: account.accountTitle };
  });
}

export function createSalesInvoiceAccountingEntries(
  lineItems: SalesInvoiceLineItem[],
  existingEntries: SalesInvoiceAccountEntry[] = [],
): SalesInvoiceAccountEntry[] {
  const totals = calculateSalesInvoiceTotals(lineItems);
  const salesDiscount = Math.round((lineItems.reduce((sum, item) => {
    const discount = getSalesInvoiceItemAmounts(item).discountAmount;
    const isVatable = String(item.vatable).toLowerCase() === "true" || item.vatType === "VATable";
    const isVatInclusive = isVatable && String(item.vatInc).toLowerCase() === "true";
    return sum + (isVatInclusive ? discount / 1.12 : discount);
  }, 0) + Number.EPSILON) * 100) / 100;
  const standardEntries = [
    {
      id: "accounts-receivable",
      accountTitle: "Accounts Receivable - Trade",
      debit: totals.netAmount,
      credit: 0,
    },
    {
      id: "sales-discount",
      accountTitle: "Sales Discount",
      debit: salesDiscount,
      credit: 0,
    },
    ...(totals.ewtAmount > 0
      ? [{
          id: "creditable-withholding-tax",
          accountTitle: "Creditable Withholding Tax",
          debit: totals.ewtAmount,
          credit: 0,
        }]
      : []),
    {
      id: "output-tax",
      accountTitle: "Output Tax",
      debit: 0,
      credit: totals.vatAmount,
    },
    {
      id: "sales",
      accountTitle: "Sales",
      debit: 0,
      credit: totals.netOfVatAmount + salesDiscount,
    },
  ];
  const standardIds = new Set([
    "accounts-receivable",
    "sales-discount",
    "creditable-withholding-tax",
    "output-tax",
    "sales",
  ]);
  const matchedExistingEntries = new Set<SalesInvoiceAccountEntry>();
  const generatedEntries = standardEntries.map((entry, index) => {
    const byId = existingEntries.find((candidate) => !matchedExistingEntries.has(candidate) && candidate.id === entry.id);
    const byTitle = existingEntries.find(
      (candidate) => !matchedExistingEntries.has(candidate) && candidate.accountTitle.trim().toLowerCase() === entry.accountTitle.toLowerCase(),
    );
    const indexCandidate = existingEntries[index];
    const indexCandidateIsAnotherStandardAccount = standardEntries.some(
      (standardEntry) => standardEntry.id !== entry.id && standardEntry.accountTitle.toLowerCase() === indexCandidate?.accountTitle.trim().toLowerCase(),
    );
    const previousEntry = byId ?? byTitle ?? (
      indexCandidate && !matchedExistingEntries.has(indexCandidate) && !indexCandidateIsAnotherStandardAccount
        ? indexCandidate
        : undefined
    );
    if (previousEntry) matchedExistingEntries.add(previousEntry);

    return createBlankSalesInvoiceAccountEntry({
      ...previousEntry,
      id: entry.id,
      accountTitle: previousEntry?.accountTitle || entry.accountTitle,
      debit: entry.debit.toFixed(2),
      credit: entry.credit.toFixed(2),
    });
  });
  const customEntries = existingEntries.filter((entry) => !matchedExistingEntries.has(entry) && !standardIds.has(entry.id));

  return [...generatedEntries, ...customEntries];
}

export function createSalesInvoiceFormValues(transactionNo = ""): SalesInvoiceFormValues {
  const lineItems = [createBlankSalesInvoiceLineItem()];

  return {
    accountEntries: createSalesInvoiceAccountingEntries(lineItems),
    attachments: [],
    address: "",
    amountDue: "0.00",
    billToCode: "",
    billToName: "",
    branch: "",
    commAmount: "0.00",
    commRemarks: "",
    contactNo: "",
    contactPerson: "",
    currency: "PHP",
    defaultAccount: "",
    discount: "0.00",
    documentDate: "2026-07-15",
    drNo: "",
    dueDate: "",
    ewtAmount: "0.00",
    exchangeRate: "1.0000",
    grNo: "",
    icrNo: "",
    invoiceNo: transactionNo,
    poNo: "",
    projectName: "",
    projectRef: "",
    referenceNo: "",
    remarks: "",
    resCenter: "",
    salesPersonnel: "",
    sjNo: "",
    soDate: "",
    soNo: "",
    status: "Draft",
    terms: "",
    totalSales: "0.00",
    transNo: transactionNo,
    vatAmount: "0.00",
    vceCode: "",
    vceName: "",
    lineItems,
  };
}

export function createSalesInvoiceFormValuesFromRecord(record: SalesInvoiceRecord): SalesInvoiceFormValues {
  if (record.formValues) {
    const lineItems = record.formValues.lineItems.map(recalculateSalesInvoiceLineItem);
    const existingEntries = record.formValues.accountEntries ?? [];
    const hasSavedAmounts = existingEntries.some((entry) => Number(entry.debit.replaceAll(",", "")) > 0 || Number(entry.credit.replaceAll(",", "")) > 0);

    return {
      ...createSalesInvoiceFormValues(),
      ...record.formValues,
      status: record.status,
      accountEntries: hasSavedAmounts
        ? existingEntries.map((entry) => ({ ...createBlankSalesInvoiceAccountEntry(), ...entry }))
        : createSalesInvoiceAccountingEntries(lineItems, existingEntries),
      lineItems,
    };
  }

  const lineItems = [
    createBlankSalesInvoiceLineItem({
      amountDue: record.amount.toFixed(2),
      name: "Sales item",
      price: record.amount.toFixed(4),
      totalSales: record.amount.toFixed(2),
    }),
  ];

  return {
    ...createSalesInvoiceFormValues(),
    accountEntries: createSalesInvoiceAccountingEntries(lineItems),
    amountDue: record.amount.toFixed(2),
    billToName: record.customerName,
    dueDate: record.dueDate,
    documentDate: record.invoiceDate,
    invoiceNo: record.invoiceNo,
    referenceNo: record.referenceNo,
    status: record.status,
    totalSales: record.amount.toFixed(2),
    transNo: record.invoiceNo,
    vceName: record.customerName,
    lineItems,
  };
}

export function createSalesInvoiceRecordFromForm(values: SalesInvoiceFormValues, existingRecord?: SalesInvoiceRecord): SalesInvoiceRecord {
  const totals = calculateSalesInvoiceTotals(values.lineItems);

  return {
    id: existingRecord?.id ?? `si-${Date.now()}`,
    amount: totals.netAmount,
    customerName: values.vceName || values.billToName,
    dueDate: values.dueDate,
    formValues: {
      ...values,
      lineItems: values.lineItems.map(recalculateSalesInvoiceLineItem),
    },
    invoiceDate: values.documentDate,
    invoiceNo: values.transNo || values.invoiceNo,
    referenceNo: values.referenceNo,
    status: normalizeSalesInvoiceStatus(values.status),
  };
}
