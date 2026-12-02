import type { AccountingEntry } from "@gr8books/frontend/products/books/types/accounting/AccountingEntryTypes";

export type PurchaseJournalStatus = "Draft" | "For Approval" | "Posted" | "Disapproved" | "Cancelled";

export type PurchaseJournalApiStatus = "DRAFT" | "FOR_APPROVAL" | "POSTED" | "DISAPPROVED" | "CANCELLED";

export type PurchaseJournalFormMode = "add" | "edit" | "view";

export type PurchaseJournalAccountingEntry = AccountingEntry;

export type PurchaseJournalFormValues = {
  transNo: string;
  journalDate: string;
  postingDate: string;
  vceCode: string;
  vceName: string;
  supplierAddress: string;
  supplierTin: string;
  invoiceNo: string;
  invoiceDate: string;
  referenceNo: string;
  terms: string;
  dueDate: string;
  currency: string;
  responsibilityCenterId: string;
  responsibilityCenter: string;
  remarks: string;
  status: PurchaseJournalStatus;
  accountingEntries: PurchaseJournalAccountingEntry[];
};

export type PurchaseJournalRecord = PurchaseJournalFormValues & {
  id: string;
  branchUnitId: number;
  totalDebit: number;
  totalCredit: number;
  createdAt: string;
  updatedAt: string;
};

export type PurchaseJournalFormErrors = Partial<Record<keyof PurchaseJournalFormValues, string>>;

export type PurchaseJournalFieldUpdater = <TField extends keyof PurchaseJournalFormValues>(
  field: TField,
  value: PurchaseJournalFormValues[TField],
) => void;
