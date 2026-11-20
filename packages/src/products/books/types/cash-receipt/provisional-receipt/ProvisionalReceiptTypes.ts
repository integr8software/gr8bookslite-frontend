import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";

export type ProvisionalReceiptActionMode = "add" | "edit" | "view";

export type ProvisionalReceiptActionTab = "details" | "attachments";

export type ProvisionalReceiptEntryView = "collection" | "accounting";

export type ProvisionalReceiptStatus = "Cancelled" | "Disapproved" | "Draft" | "For Approval" | "Posted";

export type ProvisionalReceiptRecord = {
  id: string;
  temporaryId?: string | null;
  transactionNo?: string;
  amount: number;
  createdBy?: string | null;
  createdAt?: string;
  collectionType: string;
  customerName: string;
  partyCode: string;
  formValues?: ProvisionalReceiptFormValues;
  receiptDate: string;
  receiptNo: string;
  referenceNo: string;
  remarks: string;
  status: ProvisionalReceiptStatus;
  updatedBy?: string | null;
  updatedAt?: string;
};

export type ProvisionalReceiptLineEntry = {
  id: string;
  accountCode: string;
  accountTitle: string;
  collectionType: string;
  customerName: string;
  partyCode: string;
  partyName: string;
  bankName: string;
  checkNo: string;
  checkDate: string;
  grossReceipt: string;
  vatType: string;
  vatPercent: string;
  cwtCode: string;
  cwtPercent: string;
  particulars: string;
  responsibilityCenter: string;
  vatExempt: string;
  vat: string;
  ewt: string;
  debit: string;
  credit: string;
  referenceNo: string;
};

export type ProvisionalReceiptFormValues = {
  receiptNo: string;
  transactionNo?: string;
  receiptDate: string;
  referenceNo: string;
  customerName: string;
  partyCode: string;
  paymentType: string;
  paymentId: string;
  settlementAccountCode?: string;
  settlementAccountTitle?: string;
  bankName: string;
  fromBank?: string;
  fromAccountNo?: string;
  toBank?: string;
  toAccountNo?: string;
  checkNo: string;
  checkDate: string;
  isMultiCheckNumber?: boolean;
  currency: string;
  exchangeRate: string;
  status: string;
  remarks: string;
  lineEntries: ProvisionalReceiptLineEntry[];
  attachments?: TransactionAttachment[];
};

export type ProvisionalReceiptTotals = {
  credit: number;
  debit: number;
  ewt: number;
  grossReceipt: number;
  vat: number;
  vatExempt: number;
};

export type ProvisionalReceiptSourceReference = {
  moduleCode: "SQ" | "SO" | "DR";
  moduleRefNo: string;
  sourceModule: string;
  sourceRecordId?: string;
};

export type ProvisionalReceiptCopyFromRecord = AppCopyFromRecord & {
  sourceRecordId?: string;
  sourceReferences?: ProvisionalReceiptSourceReference[];
  customerName?: string;
  partyCode?: string;
  paymentType?: string;
  bankName?: string;
  checkNo?: string;
  checkDate?: string;
  currency?: string;
  exchangeRate?: string;
  collectionType?: string;
  grossReceipt?: string;
  vatExempt?: string;
  vat?: string;
  ewt?: string;
  vatType?: string;
  vatPercent?: string;
  cwtCode?: string;
  cwtPercent?: string;
  particulars?: string;
  responsibilityCenter?: string;
  debit?: string;
  credit?: string;
  accountCode?: string;
  accountTitle?: string;
  lineEntries?: ProvisionalReceiptLineEntry[];
};
