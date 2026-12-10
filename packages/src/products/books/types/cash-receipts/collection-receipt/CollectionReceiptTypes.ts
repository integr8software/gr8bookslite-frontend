import type {
  createCollectionReceipt,
  fetchCollectionReceipt,
  fetchCollectionReceipts,
  mapApiCollectionReceipt,
  updateCollectionReceipt,
  updateCollectionReceiptStatus,
  CollectionReceiptListData,
} from "@gr8books/frontend/products/books/services/cash-receipts/collection-receipt/CollectionReceiptApi";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

export type CollectionReceiptActionMode = "add" | "edit" | "view";

export type CollectionReceiptActionTab = "details" | "attachments";

export type CollectionReceiptEntryView = "collection" | "accounting";

export type CollectionReceiptStatus = "Cancelled" | "Disapproved" | "Draft" | "For Approval" | "Posted";

export type CollectionReceiptRecord = {
  id: string;
  temporaryId?: string | null;
  transactionNo?: string;
  amount: number;
  createdBy?: string | null;
  createdAt?: string;
  collectionType: string;
  customerName: string;
  partyCode: string;
  formValues?: CollectionReceiptFormValues;
  receiptDate: string;
  receiptNo: string;
  referenceNo: string;
  remarks: string;
  status: CollectionReceiptStatus;
  updatedBy?: string | null;
  updatedAt?: string;
};

export type CollectionReceiptLineEntry = {
  /** Chart of Accounts ID saved on the line (e.g. a Cash Advance refund); empty when derived from the Collection Type. */
  accountId?: string;
  /** Copy From source document, saved as a foreign key on the line (one per source type). */
  billingId?: string;
  billingInvoiceId?: string;
  billingStatementId?: string;
  salesInvoiceId?: string;
  serviceInvoiceId?: string;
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
  // The referenced Sales Invoice already deducted CWT; this line must not withhold it again.
  invoiceCwtRecorded?: boolean;
};

export type CollectionReceiptFormValues = {
  fundId?: string | null;
  fundReturnPurpose?: "DECREASE" | "CLOSURE" | null;
  pcfRfCountSheetId?: string | null;
  discountAmount?: number;
  receiptNo: string;
  transactionNo?: string;
  receiptDate: string;
  referenceNo: string;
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
  lineEntries: CollectionReceiptLineEntry[];
  attachments?: TransactionAttachment[];
};

export type CollectionReceiptTotals = {
  credit: number;
  debit: number;
  ewt: number;
  grossReceipt: number;
  vat: number;
  vatExempt: number;
};

export type CollectionReceiptSourceReference = {
  moduleCode: "SQ" | "SO" | "DR" | "SQS";
  moduleRefNo: string;
  referenceDate?: string;
  sourceModule: "Sales Quotation" | "Sales Order" | "Delivery Receipt" | "Service Quotation";
  sourceRecordId?: string;
};

export type CollectionReceiptCopyFromRecord = AppCopyFromRecord & {
  fundId?: string | null;
  fundReturnPurpose?: "DECREASE" | "CLOSURE" | null;
  pcfRfCountSheetId?: string | null;
  settlementAccountCode?: string;
  settlementAccountTitle?: string;
  accountId?: string;
  cashAdvanceRefundNo?: string;
  cashAdvanceRefundId?: string;
  sourceRecordId?: string;
  /** Copy From source kind: billing, billing-invoice, billing-statement, sales-invoice or service-invoice. */
  sourceKind?: string;
  sourceReferences?: CollectionReceiptSourceReference[];
  invoiceCwtAmount?: number;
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
  lineEntries?: CollectionReceiptLineEntry[];
};

export type CollectionReceiptLinkedReferenceOptions = {
  referenceText: string;
  sourceCashAdvanceNo?: string;
  sourceDocument?: { type: "CV" | "DV" | "JV"; id?: string };
  receiptType?: "OR" | "AR" | "CR";
  receiptId?: string;
  currentDocumentNo?: string;
  rows: ModuleReferenceRow[];
};

export type CollectionReceiptListQuery = Parameters<typeof fetchCollectionReceipts>[0];

export type CollectionReceiptApi<TReceipt = Parameters<typeof mapApiCollectionReceipt>[0]> = {
  createReceipt: typeof createCollectionReceipt;
  fetchReceipt: typeof fetchCollectionReceipt;
  fetchReceipts: (query?: CollectionReceiptListQuery) => Promise<{
    [Field in keyof Pick<CollectionReceiptListData, "receipts">]: TReceipt[];
  }>;
  mapApiReceipt: (receipt: TReceipt) => CollectionReceiptRecord;
  updateReceipt: typeof updateCollectionReceipt;
  updateReceiptStatus: typeof updateCollectionReceiptStatus;
};

export type CollectionReceiptStoreState = {
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  receipts: CollectionReceiptRecord[];
  refreshRecords: () => void;
  updateReceiptStatus: (receipt: CollectionReceiptRecord, status: CollectionReceiptStatus) => void;
};

export type CollectionReceiptModuleConfig<TReceipt = Parameters<typeof mapApiCollectionReceipt>[0]> = {
  api?: CollectionReceiptApi<TReceipt>;
  copyFromRecords?: CollectionReceiptCopyFromRecord[];
  receiptLabel?: string;
  transactionNumberCode?: string;
  storageKey?: string;
};
