import type { SortingState, VisibilityState } from "@tanstack/react-table";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type {
  RequestForPaymentConfirmationAction,
  RequestForPaymentEntryColumnConfig,
  RequestForPaymentItemColumnId,
  RequestForPaymentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";

export const RequestForPaymentLink = getModuleRoute("RFP");
export const RequestForPaymentAddLink = `${RequestForPaymentLink}/add`;
export const getRequestForPaymentEditLink = (recordId: string) => `${RequestForPaymentLink}/edit/${recordId}`;
export const getRequestForPaymentViewLink = (recordId: string) => `${RequestForPaymentLink}/view/${recordId}`;
export const RequestForPaymentPaginationStorageKey = "cash-disbursements-request-for-payment-table";
export const RequestForPaymentTablePreferencesStorageKey = "gr8booksneo:request-for-payment:table-preferences";
export const RequestForPaymentTablePreferencesModuleKey = "cash-disbursements:request-for-payment";
export const RequestForPaymentTransactionPrefix = "RFP";
export const RequestForPaymentBackendModuleKey = "cash-disbursements:request-for-payment";

export const RequestForPaymentCopyFromSources = [
  "Purchase Order",
  "Accounts Payable Voucher",
] as const;

export const RequestForPaymentColumnLabels = {
  transactionNo: "Request No.",
  documentDate: "Document Date",
  dateNeeded: "Date Needed",
  partyName: "Payee Name",
  currency: "Currency",
  exchangeRate: "Exchange Rate",
  paymentTypeName: "Payment Method",
  amount: "Total Amount",
  remarks: "Remarks",
  createdBy: "Created By",
  createdAt: "Date Created",
  updatedBy: "Updated By",
  updatedAt: "Date Modified",
  status: "Status",
  actions: "Actions",
} as const;

export const RequestForPaymentDefaultVisibleColumnIds = [
  "transactionNo",
  "documentDate",
  "dateNeeded",
  "partyName",
  "paymentTypeName",
  "amount",
  "status",
  "actions",
] as const;

export const RequestForPaymentDefaultColumnOrder = Object.keys(RequestForPaymentColumnLabels);

export const RequestForPaymentDefaultSorting: SortingState = [];

export const RequestForPaymentDefaultColumnVisibility: VisibilityState = Object.fromEntries(
  Object.keys(RequestForPaymentColumnLabels).map((columnId) => [
    columnId,
    RequestForPaymentDefaultVisibleColumnIds.includes(
      columnId as (typeof RequestForPaymentDefaultVisibleColumnIds)[number],
    ),
  ]),
);

export const RequestForPaymentStatuses = {
  cancelled: "Cancelled",
  closed: "Closed",
  disapproved: "Disapproved",
  draft: "Draft",
  forApproval: "For Approval",
  open: "Open",
  approved: "Approved",
} as const;

export const RequestForPaymentConfirmationDialogTitles: Record<RequestForPaymentConfirmationAction, string> = {
  save: "Save Request for Payment?",
  draft: "Save Request for Payment as Draft?",
  approve: "Approve Request for Payment?",
  disapprove: "Disapprove Request for Payment?",
  returnDraft: "Return Request for Payment to Draft?",
  undoApproval: "Undo Request for Payment Approval?",
  undoDisapproval: "Undo Request for Payment Disapproval?",
  cancel: "Cancel Request for Payment?",
};

export const RequestForPaymentConfirmationDialogConfirmLabels: Record<RequestForPaymentConfirmationAction, string> = {
  save: "Save and Submit",
  draft: "Save as Draft",
  approve: "Approve",
  disapprove: "Disapprove",
  returnDraft: "Return to Draft",
  undoApproval: "Undo Approval",
  undoDisapproval: "Undo Disapproval",
  cancel: "Cancel Transaction",
};

export const RequestForPaymentRecordStatuses = [
  "Approved",
  "For Approval",
  "Draft",
  "Disapproved",
  "Cancelled",
] as const satisfies readonly RequestForPaymentStatus[];

export const RequestForPaymentStatusOptions = ["All", ...RequestForPaymentRecordStatuses] as const;

// Payment Request Items entry table. Mirrors the Petty Cash Voucher detail table
// (PettyCashVoucherDetailColumns) so both modules share one line layout.
export const RequestForPaymentDetailColumns = [
  { id: "supplierName", label: "Vendor Name", width: 160, defaultVisible: true, protected: true },
  { id: "disbursementType", label: "Disbursement Type", width: 155, defaultVisible: true, protected: true },
  { id: "amount", label: "Amount", width: 110, defaultVisible: true, protected: true },
  { id: "grossAmount", label: "Gross Amount", width: 110, defaultVisible: true, protected: false },
  { id: "vatType", label: "VAT Type", width: 112, defaultVisible: true, protected: false },
  { id: "vatPercent", label: "VAT %", width: 70, defaultVisible: false, protected: false },
  { id: "vatAmount", label: "VAT Amount", width: 100, defaultVisible: true, protected: false },
  { id: "netAmount", label: "Net of Value Added Tax", width: 100, defaultVisible: true, protected: false },
  { id: "atcTreatment", label: "EWT Treatment", width: 100, defaultVisible: true, protected: false },
  { id: "atcCode", label: "EWT Code", width: 110, defaultVisible: true, protected: false },
  { id: "atcPercent", label: "EWT %", width: 70, defaultVisible: false, protected: false },
  { id: "atcAmount", label: "EWT Amount", width: 120, defaultVisible: true, protected: false },
  { id: "disburseAmount", label: "Net Amount Payable", width: 135, defaultVisible: true, protected: true },
  { id: "responsibilityCenterName", label: "Responsibility Center", width: 190, defaultVisible: false, protected: false },
  { id: "particulars", label: "Particulars", width: 220, defaultVisible: true, protected: false },
  { id: "date", label: "Date", width: 100, defaultVisible: false, protected: false },
] as const satisfies readonly RequestForPaymentEntryColumnConfig[];

export const RequestForPaymentDetailTablePreferencesStorageKey = "gr8books:request-for-payment:detail-table-preferences-v2";
export const RequestForPaymentDefaultItemColumnIds: RequestForPaymentItemColumnId[] = RequestForPaymentDetailColumns.map(({ id }) => id);
export const RequestForPaymentDefaultVisibleItemColumnIds: RequestForPaymentItemColumnId[] = RequestForPaymentDetailColumns.filter(
  ({ defaultVisible }) => defaultVisible,
).map(({ id }) => id);
export const RequestForPaymentItemColumnLabels = Object.fromEntries(
  RequestForPaymentDetailColumns.map(({ id, label }) => [id, label]),
) as Record<RequestForPaymentItemColumnId, string>;
export const RequestForPaymentItemColumnWidths = Object.fromEntries(
  RequestForPaymentDetailColumns.map(({ id, width }) => [id, width]),
) as Record<RequestForPaymentItemColumnId, number>;
export const RequestForPaymentFrozenItemColumnIds = new Set<RequestForPaymentItemColumnId>(["supplierName", "disbursementType"]);
export const RequestForPaymentProtectedItemColumnIds = new Set<RequestForPaymentItemColumnId>(
  RequestForPaymentDetailColumns.filter(({ protected: isProtected }) => isProtected).map(({ id }) => id),
);

// Request for Payment Totals (section 5). Row labels double as the saved row ids.
export const RequestForPaymentTotalsCustomizationKey = "request-for-payment:visible-totals:v2";
export const RequestForPaymentTotalsRowLabels = {
  grossAmount: "Subtotal (Gross Amount)",
  netOfVat: "Net of Value Added Tax",
  vat: "Input Value Added Tax",
  withholding: "Less: Expanded Withholding Tax",
} as const;
export const RequestForPaymentTotalsRowOptions = Object.values(RequestForPaymentTotalsRowLabels);
export const RequestForPaymentTotalsNetPayableLabel = "Net Amount Payable";

export function canEditRequestForPayment(status: RequestForPaymentStatus) {
  return status === RequestForPaymentStatuses.draft;
}

export function canApproveRequestForPayment(status: RequestForPaymentStatus) {
  return status === RequestForPaymentStatuses.forApproval;
}

export function canDisapproveRequestForPayment(status: RequestForPaymentStatus) {
  return status === RequestForPaymentStatuses.forApproval;
}

export function canReturnToDraftRequestForPayment(status: RequestForPaymentStatus) {
  return (
    status === RequestForPaymentStatuses.forApproval ||
    status === RequestForPaymentStatuses.disapproved
  );
}

export function canUndoApprovalRequestForPayment(status: RequestForPaymentStatus) {
  return status === RequestForPaymentStatuses.approved;
}

export function canUndoDisapprovalRequestForPayment(status: RequestForPaymentStatus) {
  return status === RequestForPaymentStatuses.disapproved;
}

export function canCancelRequestForPayment(status: RequestForPaymentStatus) {
  return (
    status === RequestForPaymentStatuses.forApproval ||
    status === RequestForPaymentStatuses.approved ||
    status === RequestForPaymentStatuses.disapproved
  );
}

export function canDeleteDraftRequestForPayment(status: RequestForPaymentStatus) {
  return status === RequestForPaymentStatuses.draft;
}

export function getRequestForPaymentStatusDialogCopy(
  actionOrStatus:
    | RequestForPaymentStatus
    | "approve"
    | "disapprove"
    | "returnDraft"
    | "undoApproval"
    | "undoDisapproval"
    | "cancel"
    | "deleteDraft",
  recordLabel: string,
  currentStatus?: RequestForPaymentStatus,
) {
  if (actionOrStatus === "deleteDraft") {
    return {
      confirmLabel: "Delete Draft",
      cancelLabel: "Keep Draft",
      description: "This saved draft will be deleted and removed from the active draft list.",
      title: "Delete Request for Payment Draft?",
      tone: "danger" as const,
    };
  }

  if (
    actionOrStatus === "returnDraft" ||
    (actionOrStatus === RequestForPaymentStatuses.draft && currentStatus !== RequestForPaymentStatuses.draft)
  ) {
    const cancelLabel = currentStatus ? `Keep ${currentStatus}` : "Keep Current Status";
    return {
      confirmLabel: "Return to Draft",
      cancelLabel,
      description: "This transaction will be withdrawn from approval so you can edit and submit it again.",
      title: "Return Request for Payment to Draft?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoApproval" ||
    (actionOrStatus === RequestForPaymentStatuses.forApproval && currentStatus === RequestForPaymentStatuses.approved)
  ) {
    return {
      confirmLabel: "Undo Approval",
      cancelLabel: "Cancel",
      description: `This will return ${recordLabel} to For Approval for another review.`,
      title: "Undo Request for Payment Approval?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoDisapproval" ||
    (actionOrStatus === RequestForPaymentStatuses.forApproval && currentStatus === RequestForPaymentStatuses.disapproved)
  ) {
    return {
      confirmLabel: "Undo Disapproval",
      cancelLabel: "Cancel",
      description: `This will undo the disapproval of ${recordLabel} and return it to For Approval for another review.`,
      title: "Undo Request for Payment Disapproval?",
      tone: "question" as const,
    };
  }

  if (actionOrStatus === "approve" || actionOrStatus === RequestForPaymentStatuses.approved) {
    return {
      confirmLabel: "Approve",
      cancelLabel: "Cancel",
      description: `This will approve ${recordLabel}.`,
      title: "Approve Request for Payment?",
      tone: "success" as const,
    };
  }

  if (actionOrStatus === "disapprove" || actionOrStatus === RequestForPaymentStatuses.disapproved) {
    return {
      confirmLabel: "Disapprove",
      cancelLabel: "Cancel",
      description: `This will mark ${recordLabel} as Disapproved.`,
      title: "Disapprove Request for Payment?",
      tone: "danger" as const,
    };
  }

  return {
    confirmLabel: "Cancel Transaction",
    cancelLabel: "Keep Transaction",
    description: "This transaction will be marked Cancelled and removed from active processing.",
    title: "Cancel Request for Payment?",
    tone: "warning" as const,
  };
}

export const RequestForPaymentModuleCode = "RFP";
