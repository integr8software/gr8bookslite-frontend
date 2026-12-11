import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";

export type BeginningBalanceUploaderStatus =
  | "Draft"
  | "For Approval"
  | "Posted"
  | "Disapproved"
  | "Cancelled"
  | "Open";

export type BeginningBalanceUploaderActionMode = "add" | "edit" | "view";

export type BeginningBalanceUploaderDetailsTab = "details" | "attachments";

export type BeginningBalanceUploaderAccountingColumnId =
  | "accountCode"
  | "accountTitle"
  | "debit"
  | "credit"
  | "partyCode"
  | "partyName"
  | "particulars"
  | "vatType"
  | "atcCode"
  | "responsibilityCenter"
  | "refNo";

export type BeginningBalanceUploaderField =
  | BeginningBalanceUploaderAccountingColumnId
  | "accntCode"
  | "accntTitle";

export type BeginningBalanceUploaderRow = {
  id: string;
  accountCode: string;
  accountTitle: string;
  debit: string;
  credit: string;
  partyCode: string;
  partyName: string;
  particulars: string;
  vatType: string;
  atcCode: string;
  responsibilityCenter: string;
  refNo: string;
  accntCode?: string;
  accntTitle?: string;
};

export type BeginningBalanceUploaderColumn = {
  field: BeginningBalanceUploaderField;
  label: string;
  placeholder?: string;
  align?: "left" | "right";
  inputMode?: "decimal";
  type?: "date" | "text";
};

export type BeginningBalanceUploaderTotals = {
  debit: number;
  credit: number;
  variance: number;
  isBalanced?: boolean;
};

export type BeginningBalanceUploaderPasteProgress = {
  isPasting: boolean;
  total: number;
  processed: number;
  percent: number;
};

export type BeginningBalanceUploaderStatistics = {
  totalCount: number;
  postedCount: number;
  forApprovalCount: number;
  draftCount: number;
  disapprovedCount: number;
  cancelledCount: number;
};

export type BeginningBalanceUploaderFormValues = {
  currencyRate: string;
  currencyType: string;
  documentDate: string;
  remarks: string;
  rows: BeginningBalanceUploaderRow[];
  transactionNumber: string;
  status: BeginningBalanceUploaderStatus;
  attachments: TransactionAttachment[];
};

export type BeginningBalanceUploaderRecord = BeginningBalanceUploaderFormValues & {
  createdAt: string;
  id: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
};

export type BeginningBalanceUploaderRowErrors = Partial<
  Record<BeginningBalanceUploaderAccountingColumnId, string>
>;

export type BeginningBalanceUploaderFormErrors = {
  documentDate?: string;
  currencyType?: string;
  currencyRate?: string;
  rows?: string;
  [key: string]: string | undefined;
};

export type BeginningBalanceUploaderConfirmationAction =
  | "save"
  | "draft"
  | "approve"
  | "cancel";

export type BeginningBalanceUploaderEntryColumnId = BeginningBalanceUploaderAccountingColumnId;

export type BeginningBalanceUploaderOverviewColumnId =
  | "transactionNumber"
  | "documentDate"
  | "remarks"
  | "currencyType"
  | "amount"
  | "status"
  | "actions";

