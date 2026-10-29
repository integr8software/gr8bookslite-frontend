import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { useRequestForPaymentActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/request-for-payment/useRequestForPaymentActionPage";
import type { useRequestForPaymentOverviewPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/request-for-payment/useRequestForPaymentOverviewPage";

export type RequestForPaymentStatus =
  | "Draft"
  | "For Approval"
  | "Approved"
  | "Disapproved"
  | "Cancelled"
  | "Closed";

export type RequestForPaymentFormStatus = "Open" | RequestForPaymentStatus;
export type RequestForPaymentActionMode = "add" | "edit" | "view";
export type RequestForPaymentConfirmationAction =
  | "save"
  | "draft"
  | "approve"
  | "disapprove"
  | "returnDraft"
  | "undoApproval"
  | "undoDisapproval"
  | "cancel";

export type RequestForPaymentActionPageState = ReturnType<typeof useRequestForPaymentActionPage>;
export type RequestForPaymentOverviewPageState = ReturnType<typeof useRequestForPaymentOverviewPage>;

export type RequestForPaymentOpenResponsibilityCenterDrawerHandler = (rowId: string) => void;
export type RequestForPaymentOpenSupplierDrawerHandler = (rowId: string) => void;

export type RequestForPaymentEntrySectionProps = {
  page: RequestForPaymentActionPageState;
  onOpenResponsibilityCenterDrawer?: RequestForPaymentOpenResponsibilityCenterDrawerHandler;
  onOpenSupplierDrawer?: RequestForPaymentOpenSupplierDrawerHandler;
};

export type RequestForPaymentDetailEntryTableProps = RequestForPaymentEntrySectionProps;

export type RequestForPaymentRefType = "PO" | "APV" | "Billing" | "Expense" | "Contract" | "Manual";

export type RequestForPaymentItem = {
  id: string;
  date: string;
  refType: RequestForPaymentRefType;
  refNumber: string;
  sourceModule?: "PO" | "APV";
  sourceRecordId?: string;
  sourceDetailId?: string;
  sourceTransactionNoSnapshot?: string;
  sourcePartyCodeSnapshot?: string;
  sourcePartyNameSnapshot?: string;
  sourceCurrencyCodeSnapshot?: string;
  sourceAmountSnapshot?: number;
  particulars: string;
  responsibilityCenterCode: string;
  responsibilityCenterName: string;
  amount: string;
  atcTreatment?: AtcTreatment;
  atcPercent?: string;
  atcAmount?: string;
  grossAmount?: string;
  totalAmount?: string;
  remarks?: string;
};

export type RequestForPaymentItemColumnId = Exclude<
  keyof RequestForPaymentItem,
  "id" | "remarks" | "sourceModule" | "sourceRecordId" | "sourceDetailId" |
    "sourceTransactionNoSnapshot" | "sourcePartyCodeSnapshot" | "sourcePartyNameSnapshot" |
    "sourceCurrencyCodeSnapshot" | "sourceAmountSnapshot"
>;

export type RequestForPaymentFormValues = {
  transactionNo: string;
  documentDate: string;
  dateNeeded: string;
  status: RequestForPaymentFormStatus;
  partyCode: string;
  partyName: string;
  termId?: string;
  termName?: string;
  paymentTypeId?: string;
  paymentTypeName?: string;
  bankId?: string;
  bankAccountNo?: string;
  bankName?: string;
  toBank?: string;
  toAccountNo?: string;
  responsibilityCenter: string;
  responsibilityCenterCode: string;
  projectCode: string;
  projectName: string;
  currency: string;
  exchangeRate: string;
  remarks: string;
  items: RequestForPaymentItem[];
  attachments: TransactionAttachment[];
};

export type RequestForPaymentRecord = {
  id: string;
  transactionNo: string;
  documentDate: string;
  dateNeeded: string;
  partyCode: string;
  partyName: string;
  termId?: string;
  termName?: string;
  paymentTypeId?: string;
  paymentTypeName?: string;
  responsibilityCenterCode: string;
  responsibilityCenterName: string;
  projectCode?: string;
  projectName?: string;
  bankId?: string;
  bankName?: string;
  bankAccountNo?: string;
  toBank?: string;
  toAccountNo?: string;
  amount: number;
  currency: string;
  remarks: string;
  status: RequestForPaymentStatus;
  convertedTo?: "DV" | "APV";
  convertedRefNo?: string;
  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
  formValues?: RequestForPaymentFormValues;
};

export type RequestForPaymentFormErrors = Partial<Record<keyof RequestForPaymentFormValues | "items", string>>;
export type RequestForPaymentUpdateStatusHandler = (
  record: RequestForPaymentRecord,
  status: RequestForPaymentStatus,
  reason?: string,
) => void;
