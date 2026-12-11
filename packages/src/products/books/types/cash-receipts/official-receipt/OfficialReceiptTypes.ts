import type {
  createOfficialReceipt,
  fetchOfficialReceipt,
  fetchOfficialReceipts,
  mapApiOfficialReceipt,
  updateOfficialReceipt,
  updateOfficialReceiptStatus,
  OfficialReceiptListData,
} from "@gr8books/frontend/products/books/services/cash-receipts/official-receipt/OfficialReceiptApi";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

export type OfficialReceiptActionMode = "add" | "edit" | "view";

export type OfficialReceiptActionTab = "details" | "attachments";

export type OfficialReceiptEntryView = "collection" | "accounting";

export type OfficialReceiptStatus = "Cancelled" | "Disapproved" | "Draft" | "For Approval" | "Posted";

export type OfficialReceiptRecord = {
  id: string;
  temporaryId?: string | null;
  transactionNo?: string;
  amount: number;
  createdBy?: string | null;
  createdAt?: string;
  collectionType: string;
  customerName: string;
  partyCode: string;
  formValues?: OfficialReceiptFormValues;
  receiptDate: string;
  receiptNo: string;
  referenceNo: string;
  remarks: string;
  status: OfficialReceiptStatus;
  updatedBy?: string | null;
  updatedAt?: string;
};

export type OfficialReceiptLineEntry = {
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

export type OfficialReceiptFormValues = {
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
  lineEntries: OfficialReceiptLineEntry[];
  attachments?: TransactionAttachment[];
};

export type OfficialReceiptTotals = {
  credit: number;
  debit: number;
  ewt: number;
  grossReceipt: number;
  vat: number;
  vatExempt: number;
};

export type OfficialReceiptCopyFromRecord = AppCopyFromRecord & {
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
  lineEntries?: OfficialReceiptLineEntry[];
};

export type OfficialReceiptLinkedReferenceOptions = {
  referenceText: string;
  sourceCashAdvanceNo?: string;
  sourceDocument?: { type: "CV" | "DV" | "JV"; id?: string };
  receiptType?: "OR" | "AR" | "CR";
  receiptId?: string;
  currentDocumentNo?: string;
  rows: ModuleReferenceRow[];
};

export type OfficialReceiptListQuery = Parameters<typeof fetchOfficialReceipts>[0];

export type OfficialReceiptApi<TReceipt = Parameters<typeof mapApiOfficialReceipt>[0]> = {
  createReceipt: typeof createOfficialReceipt;
  fetchReceipt: typeof fetchOfficialReceipt;
  fetchReceipts: (query?: OfficialReceiptListQuery) => Promise<{
    [Field in keyof Pick<OfficialReceiptListData, "receipts">]: TReceipt[];
  }>;
  mapApiReceipt: (receipt: TReceipt) => OfficialReceiptRecord;
  updateReceipt: typeof updateOfficialReceipt;
  updateReceiptStatus: typeof updateOfficialReceiptStatus;
};

export type OfficialReceiptStoreState = {
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  receipts: OfficialReceiptRecord[];
  refreshRecords: () => void;
  updateReceiptStatus: (receipt: OfficialReceiptRecord, status: OfficialReceiptStatus) => void;
};

export type OfficialReceiptModuleConfig<TReceipt = Parameters<typeof mapApiOfficialReceipt>[0]> = {
  api?: OfficialReceiptApi<TReceipt>;
  copyFromRecords?: OfficialReceiptCopyFromRecord[];
  receiptLabel?: string;
  storageKey?: string;
};
