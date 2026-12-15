import type {
  createAcknowledgementReceipt,
  fetchAcknowledgementReceipt,
  fetchAcknowledgementReceipts,
  mapApiAcknowledgementReceipt,
  updateAcknowledgementReceipt,
  updateAcknowledgementReceiptStatus,
  AcknowledgementReceiptListData,
} from "@gr8books/frontend/products/books/services/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptApi";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

export type AcknowledgementReceiptActionMode = "add" | "edit" | "view";

export type AcknowledgementReceiptActionTab = "details" | "attachments";

export type AcknowledgementReceiptEntryView = "collection" | "accounting";

export type AcknowledgementReceiptStatus = "Cancelled" | "Disapproved" | "Draft" | "For Approval" | "Posted";

export type AcknowledgementReceiptRecord = {
  id: string;
  temporaryId?: string | null;
  transactionNo?: string;
  amount: number;
  createdBy?: string | null;
  createdAt?: string;
  collectionType: string;
  customerName: string;
  partyCode: string;
  formValues?: AcknowledgementReceiptFormValues;
  receiptDate: string;
  receiptNo: string;
  referenceNo: string;
  cashAdvanceRefundNo?: string;
  cashAdvanceRefundId?: string;
  remarks: string;
  status: AcknowledgementReceiptStatus;
  updatedBy?: string | null;
  updatedAt?: string;
};

export type AcknowledgementReceiptLineEntry = {
  /** Chart of Accounts ID saved on the line (e.g. a Cash Advance refund); empty when derived from the Collection Type. */
  accountId?: string;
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

export type AcknowledgementReceiptFormValues = {
  fundId?: string | null;
  fundReturnPurpose?: "DECREASE" | "CLOSURE" | null;
  pcfRfCountSheetId?: string | null;
  receiptNo: string;
  transactionNo?: string;
  receiptDate: string;
  referenceNo: string;
  /** Service Invoice this receipt was copied from (Copy From). */
  serviceInvoiceId?: string;
  cashAdvanceRefundNo?: string;
  cashAdvanceRefundId?: string;
  customerName: string;
  partyCode: string;
  paymentType: string;
  paymentId: string;
  /** Payment Type classification label ("Cash", "Check", ...). Cash is decided by classification, never by name. */
  paymentClassification: string;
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
  lineEntries: AcknowledgementReceiptLineEntry[];
  attachments?: TransactionAttachment[];
};

export type AcknowledgementReceiptTotals = {
  credit: number;
  debit: number;
  ewt: number;
  grossReceipt: number;
  vat: number;
  vatExempt: number;
};

export type AcknowledgementReceiptCopyFromRecord = AppCopyFromRecord & {
  fundId?: string | null;
  fundReturnPurpose?: "DECREASE" | "CLOSURE" | null;
  pcfRfCountSheetId?: string | null;
  settlementAccountCode?: string;
  settlementAccountTitle?: string;
  accountId?: string;
  cashAdvanceRefundNo?: string;
  cashAdvanceRefundId?: string;
  customerName?: string;
  partyCode?: string;
  paymentType?: string;
  paymentId?: string;
  paymentClassification?: string;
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
  lineEntries?: AcknowledgementReceiptLineEntry[];
};

export type AcknowledgementReceiptLinkedReferenceOptions = {
  referenceText: string;
  sourceCashAdvanceNo?: string;
  sourceDocument?: { type: "CV" | "DV" | "JV"; id?: string };
  receiptType?: "OR" | "AR" | "CR";
  receiptId?: string;
  currentDocumentNo?: string;
  rows: ModuleReferenceRow[];
};

export type AcknowledgementReceiptListQuery = Parameters<typeof fetchAcknowledgementReceipts>[0];

export type AcknowledgementReceiptApi<TReceipt = Parameters<typeof mapApiAcknowledgementReceipt>[0]> = {
  createReceipt: typeof createAcknowledgementReceipt;
  fetchReceipt: typeof fetchAcknowledgementReceipt;
  fetchReceipts: (query?: AcknowledgementReceiptListQuery) => Promise<{
    [Field in keyof Pick<AcknowledgementReceiptListData, "receipts">]: TReceipt[];
  }>;
  mapApiReceipt: (receipt: TReceipt) => AcknowledgementReceiptRecord;
  updateReceipt: typeof updateAcknowledgementReceipt;
  updateReceiptStatus: typeof updateAcknowledgementReceiptStatus;
};

export type AcknowledgementReceiptStoreState = {
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  receipts: AcknowledgementReceiptRecord[];
  refreshRecords: () => void;
  updateReceiptStatus: (receipt: AcknowledgementReceiptRecord, status: AcknowledgementReceiptStatus) => void;
};

export type AcknowledgementReceiptModuleConfig<TReceipt = Parameters<typeof mapApiAcknowledgementReceipt>[0]> = {
  api?: AcknowledgementReceiptApi<TReceipt>;
  copyFromRecords?: AcknowledgementReceiptCopyFromRecord[];
  receiptLabel?: string;
  storageKey?: string;
};
