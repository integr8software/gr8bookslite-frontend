import { PurchaseJournalTermsOptions } from "@gr8books/frontend/products/books/constants/purchasing/purchase-journal/PurchaseJournalConstants";
import { getAccountingEntryTotals } from "@gr8books/frontend/products/books/data/accounting-entry/AccountingEntryTotals";
import type {
  PurchaseJournalAccountingEntry,
  PurchaseJournalFormValues,
  PurchaseJournalRecord,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-journal/PurchaseJournalTypes";
import { todayDateValue } from "@gr8books/frontend/shared/utils/date.util";

export function createBlankPurchaseJournalAccountingEntry(
  overrides: Partial<PurchaseJournalAccountingEntry> = {},
): PurchaseJournalAccountingEntry {
  return {
    id: `pj-accounting-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    accountCode: "",
    accountTitle: "",
    debit: 0,
    credit: 0,
    partyCode: "",
    partyName: "",
    particulars: "",
    vatType: "",
    atcCode: "",
    responsibilityCenter: "",
    refNo: "",
    ...overrides,
  };
}

export function createPurchaseJournalInitialValues(transNo = ""): PurchaseJournalFormValues {
  const today = todayDateValue();

  return {
    transNo,
    journalDate: today,
    postingDate: today,
    vceCode: "",
    vceName: "",
    supplierAddress: "",
    supplierTin: "",
    invoiceNo: "",
    invoiceDate: today,
    referenceNo: "",
    terms: "",
    dueDate: today,
    currency: "PHP",
    responsibilityCenterId: "",
    responsibilityCenter: "",
    remarks: "",
    status: "Draft",
    accountingEntries: [createBlankPurchaseJournalAccountingEntry(), createBlankPurchaseJournalAccountingEntry()],
  };
}

export function createPurchaseJournalFormValues(record: PurchaseJournalRecord): PurchaseJournalFormValues {
  const {
    id: _id,
    branchUnitId: _branchUnitId,
    totalDebit: _totalDebit,
    totalCredit: _totalCredit,
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    ...values
  } = record;
  return {
    ...values,
    accountingEntries: record.accountingEntries.length
      ? record.accountingEntries.map((entry) => ({ ...entry }))
      : [createBlankPurchaseJournalAccountingEntry()],
  };
}

export function purchaseJournalEntryHasData(entry: PurchaseJournalAccountingEntry) {
  return Boolean(
    entry.accountCode.trim() ||
      entry.accountTitle.trim() ||
      entry.particulars.trim() ||
      Number(entry.debit) > 0 ||
      Number(entry.credit) > 0,
  );
}

export function getFilledPurchaseJournalEntries(entries: PurchaseJournalAccountingEntry[]) {
  return entries.filter(purchaseJournalEntryHasData);
}

export function getPurchaseJournalTotals(entries: PurchaseJournalAccountingEntry[]) {
  return getAccountingEntryTotals(entries);
}

export function getPurchaseJournalAmount(record: Pick<PurchaseJournalRecord, "totalDebit">) {
  return record.totalDebit;
}

export function getPurchaseJournalDueDate(baseDate: string, terms: string) {
  const option = PurchaseJournalTermsOptions.find((term) => term.label === terms);
  if (!option || !baseDate) return baseDate;

  const date = new Date(`${baseDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return baseDate;
  date.setDate(date.getDate() + option.days);

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatPurchaseJournalAmount(amount: number) {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
