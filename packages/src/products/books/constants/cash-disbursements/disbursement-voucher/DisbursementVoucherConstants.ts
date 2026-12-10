import type { SortingState, VisibilityState } from "@tanstack/react-table";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import { TransactionOverviewColumnWidths } from "@gr8books/frontend/shared/constants/module/TransactionOverviewConstants";
import type {
  DisbursementVoucherActionMode,
  DisbursementVoucherCopySource,
  DisbursementVoucherPaymentErrorField,
  DisbursementVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";

export function getDisbursementVoucherSubmitDialogCopy(
  mode: DisbursementVoucherActionMode,
  status: DisbursementVoucherStatus,
  recordLabel = "this disbursement voucher",
) {
  const isDraft = status === DisbursementVoucherStatuses.Draft;
  const isEdit = mode === DisbursementVoucherActionModes.Edit;
  const isSubmittingEdit = isEdit && status === DisbursementVoucherStatuses.ForApproval;
  const title = isSubmittingEdit
    ? "Submit Disbursement Voucher for Approval?"
    : isEdit ? "Save Disbursement Voucher?" : isDraft ? "Save Disbursement Voucher as Draft?" : "Save Disbursement Voucher?";
  const description = isSubmittingEdit
    ? `This will save and submit ${recordLabel} for approval.`
    : isEdit
    ? `This will save changes to ${recordLabel}.`
    : isDraft
      ? `This will save ${recordLabel} as draft.`
      : `This will save and submit ${recordLabel}.`;
  const confirmLabel = isSubmittingEdit ? "Submit for Approval" : isEdit ? "Save" : isDraft ? "Save as Draft" : "Save and Submit";

  return {
    confirmLabel,
    description,
    iconTone: isEdit ? ("update" as const) : ("save" as const),
    pendingLabel: isSubmittingEdit ? "Submitting..." : "Saving...",
    title,
  };
}

export const DisbursementVoucherLink = getModuleRoute("DV");
export const DisbursementVoucherAddLink = `${DisbursementVoucherLink}/add`;
export const getDisbursementVoucherEditLink = (recordId: string) => `${DisbursementVoucherLink}/edit/${recordId}`;
export const getDisbursementVoucherViewLink = (recordId: string) => `${DisbursementVoucherLink}/view/${recordId}`;

export const DisbursementVoucherActionModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, DisbursementVoucherActionMode>;

export const DisbursementVoucherTablePaginationStorageKey = "cash-disbursements-disbursement-voucher";

export const DisbursementVoucherTablePreferencesStorageKey = "gr8booksneo:disbursement-voucher:table-preferences";
export const DisbursementVoucherTablePreferencesModuleKey = "cash-disbursements:disbursement-voucher";
export const DisbursementVoucherTransactionStorageKey = "gr8books.disbursement-voucher.transactions";
export const DisbursementVoucherRecordStorageKey = "gr8books.disbursement-voucher.vouchers";

export const DisbursementVoucherCopyFromTarget = "disbursement-voucher";
export const BalancedEntryStatus = "Balanced";

export const DisbursementVoucherBankSelectPlaceholder = "--Select Bank--";
export const DisbursementVoucherBankSearchPlaceholder = "Search bank";

export const DisbursementVoucherCopySources: DisbursementVoucherCopySource[] = [
  "Accounts Payable Voucher",
  "Advances to Suppliers",
  "Cash Advance",
  "Cash Advance Reimbursement",
  "Fund",
  "Petty Cash Replenishment",
  "Revolving Fund Replenishment",
  "Request for Payment",
  "Purchase Order",
  "Purchase Journal",
  "Receiving Report",
];

export const DisbursementVoucherNotFoundCopy = {
  actionLabel: "Return to Disbursement Vouchers",
  description: "The selected transaction is no longer available, or the voucher link is no longer valid.",
  title: "Disbursement record not found",
} as const;

export const DisbursementVoucherPaymentInformationErrorFields = [
  "bankAccountCode",
  "checkDate",
  "checkNo",
  "payee",
  "transferAccountNo",
  "transferToBank",
] as const satisfies readonly DisbursementVoucherPaymentErrorField[];

export const DisbursementVoucherStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Open: "Open",
  Posted: "Posted",
} as const satisfies Record<string, DisbursementVoucherStatus>;

export const DisbursementVoucherAllStatusFilter = "all";

export const EditableDisbursementVoucherStatuses: readonly DisbursementVoucherStatus[] = [
  DisbursementVoucherStatuses.Draft,
];

export const DisbursementVoucherWorkflowSteps = [
  {
    id: "details",
    title: "Voucher Details",
    description: "Select the transaction and define core payment information.",
  },
  {
    id: "entries",
    title: "Disbursement Details",
    description: "Capture the debit and credit lines for the disbursement.",
  },
  {
    id: "review",
    title: "Review",
    description: "Confirm the summary before saving the voucher.",
  },
] as const;

export const DisbursementVoucherRecordStatuses = [
  DisbursementVoucherStatuses.Posted,
  DisbursementVoucherStatuses.ForApproval,
  DisbursementVoucherStatuses.Draft,
  DisbursementVoucherStatuses.Disapproved,
  DisbursementVoucherStatuses.Cancelled,
] as const satisfies readonly DisbursementVoucherStatus[];

export const DisbursementVoucherStatusFilters = [DisbursementVoucherAllStatusFilter, ...DisbursementVoucherRecordStatuses] as const;

export const DisbursementVoucherStatusFilterOptions = [
  { label: "All statuses", value: DisbursementVoucherAllStatusFilter },
  {
    label: "Draft",
    value: DisbursementVoucherStatuses.Draft,
  },
  {
    label: "For Approval",
    value: DisbursementVoucherStatuses.ForApproval,
  },
  {
    label: "Posted",
    value: DisbursementVoucherStatuses.Posted,
  },
  {
    label: "Disapproved",
    value: DisbursementVoucherStatuses.Disapproved,
  },
  {
    label: "Cancelled",
    value: DisbursementVoucherStatuses.Cancelled,
  },
] as const;

export const DisbursementVoucherTableColumns = [
  {
    key: "voucherNo",
    label: "Voucher No.",
    className: "",
    size: TransactionOverviewColumnWidths.transactionNumber,
  },
  {
    key: "documentDate",
    label: "Document Date",
    className: "",
    size: TransactionOverviewColumnWidths.documentDate,
  },
  {
    key: "partyName",
    label: "Party Name",
    className: "",
    size: TransactionOverviewColumnWidths.partyName,
  },
  {
    key: "paymentType",
    label: "Payment Method",
    className: "",
    size: TransactionOverviewColumnWidths.paymentType,
  },
  {
    key: "currency",
    label: "Currency",
    className: "",
    size: TransactionOverviewColumnWidths.currency,
  },
  {
    key: "exchangeRate",
    label: "Exchange Rate",
    className: "",
    size: TransactionOverviewColumnWidths.exchangeRate,
  },
  {
    key: "amount",
    label: "Total Amount",
    className: "",
    size: TransactionOverviewColumnWidths.amount,
  },
  {
    key: "remarks",
    label: "Remarks",
    className: "",
    size: TransactionOverviewColumnWidths.remarks,
  },
  {
    key: "createdBy",
    label: "Created By",
    className: "",
    size: TransactionOverviewColumnWidths.auditUser,
  },
  {
    key: "createdAt",
    label: "Date Created",
    className: "",
    size: TransactionOverviewColumnWidths.auditDate,
  },
  {
    key: "updatedBy",
    label: "Updated By",
    className: "",
    size: TransactionOverviewColumnWidths.auditUser,
  },
  {
    key: "updatedAt",
    label: "Date Modified",
    className: "",
    size: TransactionOverviewColumnWidths.auditDate,
  },
  {
    key: "status",
    label: "Status",
    className: "text-center",
    size: TransactionOverviewColumnWidths.status,
  },
  {
    label: "Actions",
    className: "text-center",
    size: TransactionOverviewColumnWidths.actions,
  },
] as const;

export const DisbursementVoucherDefaultColumnOrder = DisbursementVoucherTableColumns.map((column) =>
  "key" in column ? column.key : "actions",
);

export const DisbursementVoucherDefaultColumnVisibility: VisibilityState = {
  currency: false,
  exchangeRate: false,
  createdBy: false,
  createdAt: false,
  remarks: false,
  updatedBy: false,
  updatedAt: false,
};

export const DisbursementVoucherDefaultSorting: SortingState = [{ id: "documentDate", desc: true }];

export function canEditDisbursementVoucherStatus(status: DisbursementVoucherStatus) {
  return EditableDisbursementVoucherStatuses.includes(status);
}

export function canApproveDisbursementVoucherStatus(status: DisbursementVoucherStatus) {
  return status === DisbursementVoucherStatuses.ForApproval;
}

export function canDisapproveDisbursementVoucherStatus(status: DisbursementVoucherStatus) {
  return status === DisbursementVoucherStatuses.ForApproval;
}

// Cancel applies before posting only; a Draft is deleted instead, and a Posted voucher needs Void (not built yet).
export function canCancelDisbursementVoucherStatus(status: DisbursementVoucherStatus) {
  return status === DisbursementVoucherStatuses.ForApproval || status === DisbursementVoucherStatuses.Disapproved;
}

export function canDeleteDraftDisbursementVoucherStatus(status: DisbursementVoucherStatus) {
  return status === DisbursementVoucherStatuses.Draft;
}

export function canReturnToDraftDisbursementVoucherStatus(status: DisbursementVoucherStatus) {
  return status === DisbursementVoucherStatuses.ForApproval || status === DisbursementVoucherStatuses.Disapproved;
}

export function canUndoDisapprovalDisbursementVoucherStatus(status: DisbursementVoucherStatus) {
  return status === DisbursementVoucherStatuses.Disapproved;
}

export function getDisbursementVoucherStatusDialogCopy(
  status: DisbursementVoucherStatus,
  recordLabel: string,
  currentStatus?: DisbursementVoucherStatus,
) {
  if (status === DisbursementVoucherStatuses.ForApproval && currentStatus === DisbursementVoucherStatuses.Posted) {
    return {
      confirmLabel: "Undo Approved",
      description: `This will undo the approval of ${recordLabel} and return it to For Approval.`,
      iconTone: "undo" as const,
      pendingLabel: "Undoing Approval...",
      title: "Undo Approved Disbursement Voucher?",
      tone: "question" as const,
    };
  }

  if (status === DisbursementVoucherStatuses.ForApproval && currentStatus === DisbursementVoucherStatuses.Disapproved) {
    return {
      confirmLabel: "Undo Disapproved",
      description: `This will undo the disapproval of ${recordLabel} and return it to For Approval.`,
      iconTone: "undo" as const,
      pendingLabel: "Undoing Disapproval...",
      title: "Undo Disapproved Disbursement Voucher?",
      tone: "question" as const,
    };
  }

  if (currentStatus === DisbursementVoucherStatuses.Cancelled) {
    return {
      confirmLabel: "Undo Cancelled",
      description: `This will undo the cancellation of ${recordLabel}.`,
      iconTone: "undo" as const,
      pendingLabel: "Undoing Cancellation...",
      title: "Undo Cancelled Disbursement Voucher?",
      tone: "question" as const,
    };
  }

  if (status === DisbursementVoucherStatuses.Posted) {
    return {
      confirmLabel: "Approve Voucher",
      description: `This will approve ${recordLabel} and update its status to Posted.`,
      iconTone: "approve" as const,
      pendingLabel: "Approving...",
      title: "Approve Disbursement Voucher?",
      tone: "success" as const,
    };
  }

  if (status === DisbursementVoucherStatuses.Disapproved) {
    return {
      confirmLabel: "Disapprove Voucher",
      description: `This will mark ${recordLabel} as Disapproved.`,
      iconTone: "disapprove" as const,
      pendingLabel: "Disapproving...",
      title: "Disapprove Disbursement Voucher?",
      tone: "danger" as const,
    };
  }

  return {
    confirmLabel: "Mark as Cancelled",
    description: `This will mark ${recordLabel} as Cancelled.`,
    iconTone: "cancel" as const,
    pendingLabel: "Cancelling...",
    title: "Make Disbursement Voucher as Cancelled",
    tone: "warning" as const,
  };
}

// Disbursement Voucher Totals rows, in display order and worded like Cash Voucher Totals.
// Labels double as keys in saved column settings.
export const DisbursementVoucherTotalsRowLabels = {
  grossAmount: "Subtotal (Gross Amount)",
  netOfVat: "Net of Value Added Tax",
  vat: "Input Value Added Tax",
  withholding: "Less: Expanded Withholding Tax",
} as const;

export const DisbursementVoucherTotalsAmountForDisbursementLabel = "Amount for Disbursement";

// Bumped when the totals rows changed; old saved settings list labels that no longer exist.
export const DisbursementVoucherTotalsCustomizationKey = "disbursement-voucher:visible-totals:v4";
