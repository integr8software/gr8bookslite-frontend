import type { ColumnOrderState, SortingState } from "@tanstack/react-table";
export const ModuleScopeRfr = "RFR";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type {
  RevolvingFundReplenishmentActionMode,
  RevolvingFundReplenishmentActionTab,
  RevolvingFundReplenishmentAccountingColumnId,
  RevolvingFundReplenishmentConfirmationAction,
  RevolvingFundReplenishmentEntryColumnId,
  RevolvingFundReplenishmentEntryTab,
  RevolvingFundReplenishmentFormStatus,
  RevolvingFundReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { TransactionOverviewColumnWidths } from "@gr8books/frontend/shared/constants/module/TransactionOverviewConstants";

export const RevolvingFundReplenishmentLink = getModuleRoute("RFR");
export const RevolvingFundReplenishmentAddLink = `${RevolvingFundReplenishmentLink}/add`;
export const getRevolvingFundReplenishmentEditLink = (recordId: string) => `${RevolvingFundReplenishmentLink}/edit/${recordId}`;
export const getRevolvingFundReplenishmentViewLink = (recordId: string) => `${RevolvingFundReplenishmentLink}/view/${recordId}`;

export const RevolvingFundReplenishmentActionModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, RevolvingFundReplenishmentActionMode>;
export const RevolvingFundReplenishmentStorageKey = "cash-disbursements-revolving-fund-replenishment-records";
export const RevolvingFundReplenishmentPaginationStorageKey = "cash-disbursements-revolving-fund-replenishment-table";
export const RevolvingFundReplenishmentDetailTablePreferencesStorageKey =
  "gr8books:revolving-fund-replenishment:detail-table-preferences-v3";
export const RevolvingFundReplenishmentAccountingTablePreferencesStorageKey =
  "gr8books:revolving-fund-replenishment:accounting-table-preferences";
export const RevolvingFundReplenishmentColumnLabels = {
  transactionNo: "Replenishment No.",
  documentDate: "Document Date",
  partyName: "Requestor Name",
  accountCode: "Default Account Code",
  accountTitle: "Default Account Title",
  currency: "Currency",
  exchangeRate: "Exchange Rate",
  amount: "Total Amount",
  remarks: "Remarks",
  createdBy: "Created By",
  createdAt: "Date Created",
  updatedBy: "Updated By",
  updatedAt: "Date Modified",
  status: "Status",
  actions: "Actions",
} as const;
export const RevolvingFundReplenishmentOverviewColumnWidths: Record<keyof typeof RevolvingFundReplenishmentColumnLabels, number> = {
  transactionNo: TransactionOverviewColumnWidths.transactionNumber,
  documentDate: TransactionOverviewColumnWidths.documentDate,
  partyName: TransactionOverviewColumnWidths.partyName,
  accountCode: TransactionOverviewColumnWidths.accountCode,
  accountTitle: TransactionOverviewColumnWidths.accountTitle,
  currency: TransactionOverviewColumnWidths.currency,
  exchangeRate: TransactionOverviewColumnWidths.exchangeRate,
  amount: TransactionOverviewColumnWidths.amount,
  remarks: TransactionOverviewColumnWidths.remarks,
  createdBy: TransactionOverviewColumnWidths.auditUser,
  createdAt: TransactionOverviewColumnWidths.auditDate,
  updatedBy: TransactionOverviewColumnWidths.auditUser,
  updatedAt: TransactionOverviewColumnWidths.auditDate,
  status: TransactionOverviewColumnWidths.status,
  actions: TransactionOverviewColumnWidths.actions,
};
export const RevolvingFundReplenishmentDefaultVisibleColumnIds = [
  "transactionNo",
  "documentDate",
  "partyName",
  "amount",
  "status",
  "actions",
] as const;
export const RevolvingFundReplenishmentDefaultColumnVisibility = Object.fromEntries(
  Object.keys(RevolvingFundReplenishmentColumnLabels).map((columnId) => [
    columnId,
    RevolvingFundReplenishmentDefaultVisibleColumnIds.includes(
      columnId as (typeof RevolvingFundReplenishmentDefaultVisibleColumnIds)[number],
    ),
  ]),
);
export const RevolvingFundReplenishmentStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Open: "Open",
  Approved: "Approved",
} as const satisfies Record<string, RevolvingFundReplenishmentFormStatus>;
export const RevolvingFundReplenishmentConfirmationDialogTitles: Record<RevolvingFundReplenishmentConfirmationAction, string> = {
  save: "Save Revolving Fund Replenishment?",
  draft: "Save Revolving Fund Replenishment as Draft?",
  approve: "Approve Revolving Fund Replenishment?",
  disapprove: "Disapprove Revolving Fund Replenishment?",
  undoApproval: "Undo Revolving Fund Replenishment Approval?",
  undoDisapproval: "Undo Revolving Fund Replenishment Disapproval?",
  undoApprove: "Undo Revolving Fund Replenishment Approval?",
  undoDisapprove: "Undo Revolving Fund Replenishment Disapproval?",
  returnDraft: "Return Revolving Fund Replenishment to Draft?",
  uncancel: "Uncancel Revolving Fund Replenishment?",
  cancel: "Cancel Revolving Fund Replenishment?",
  deleteDraft: "Delete Revolving Fund Replenishment Draft?",
};
export const RevolvingFundReplenishmentConfirmationDialogConfirmLabels: Record<RevolvingFundReplenishmentConfirmationAction, string> = {
  save: "Save and Submit",
  draft: "Save as Draft",
  approve: "Approve",
  disapprove: "Disapprove",
  undoApproval: "Undo Approval",
  undoDisapproval: "Undo Disapproval",
  undoApprove: "Undo Approval",
  undoDisapprove: "Undo Disapproval",
  returnDraft: "Return to Draft",
  uncancel: "Uncancel",
  cancel: "Cancel Transaction",
  deleteDraft: "Delete Draft",
};

export const RevolvingFundReplenishmentConfirmationDialogCopy = RevolvingFundReplenishmentConfirmationDialogTitles;

export function canApproveRevolvingFundReplenishment(status: RevolvingFundReplenishmentStatus) {
  return status === RevolvingFundReplenishmentStatuses.ForApproval;
}

export function canDisapproveRevolvingFundReplenishment(status: RevolvingFundReplenishmentStatus) {
  return status === RevolvingFundReplenishmentStatuses.ForApproval;
}

export function canReturnToDraftRevolvingFundReplenishment(status: RevolvingFundReplenishmentStatus, _hasApprovalSetup = true) {
  return (
    status === RevolvingFundReplenishmentStatuses.ForApproval ||
    status === RevolvingFundReplenishmentStatuses.Disapproved
  );
}

// Uncancel always returns to Draft for re-approval, with or without an approval rule.
export function canUncancelRevolvingFundReplenishment(status: RevolvingFundReplenishmentStatus, _hasApprovalSetup = true) {
  return status === RevolvingFundReplenishmentStatuses.Cancelled;
}

// An approved document is final: it can only be cancelled.
export function canUndoApprovalRevolvingFundReplenishment(_status: RevolvingFundReplenishmentStatus) {
  return false;
}

export function canUndoDisapprovalRevolvingFundReplenishment(status: RevolvingFundReplenishmentStatus) {
  return status === RevolvingFundReplenishmentStatuses.Disapproved;
}

export function canCancelRevolvingFundReplenishment(status: RevolvingFundReplenishmentStatus) {
  return (
    status === RevolvingFundReplenishmentStatuses.ForApproval ||
    status === RevolvingFundReplenishmentStatuses.Approved ||
    status === RevolvingFundReplenishmentStatuses.Disapproved
  );
}

export function canDeleteDraftRevolvingFundReplenishment(status: RevolvingFundReplenishmentStatus) {
  return status === RevolvingFundReplenishmentStatuses.Draft;
}

export function getRevolvingFundReplenishmentStatusDialogCopy(
  actionOrStatus:
    | RevolvingFundReplenishmentStatus
    | "approve"
    | "disapprove"
    | "returnDraft"
    | "uncancel"
    | "undoApproval"
    | "undoDisapproval"
    | "undoApprove"
    | "undoDisapprove"
    | "cancel"
    | "deleteDraft",
  recordLabel: string,
  currentStatus?: RevolvingFundReplenishmentStatus,
) {
  if (actionOrStatus === "deleteDraft") {
    return {
      confirmLabel: "Delete Draft",
      cancelLabel: "Keep Draft",
      description: "This saved draft will be deleted and removed from the active draft list.",
      iconTone: "error" as const,
      pendingLabel: "Deleting Draft...",
      title: "Delete Revolving Fund Replenishment Draft?",
      tone: "danger" as const,
    };
  }

  if (actionOrStatus === "uncancel") {
    return {
      confirmLabel: "Uncancel",
      cancelLabel: "Keep Cancelled",
      description: `This will return ${recordLabel} to Draft so it can be submitted for approval again.`,
      iconTone: "undo" as const,
      pendingLabel: "Uncancelling...",
      title: "Uncancel Revolving Fund Replenishment?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "returnDraft" ||
    (actionOrStatus === RevolvingFundReplenishmentStatuses.Draft && currentStatus !== RevolvingFundReplenishmentStatuses.Draft)
  ) {
    const cancelLabel = currentStatus ? `Keep ${currentStatus}` : "Keep Current Status";
    return {
      confirmLabel: "Return to Draft",
      cancelLabel,
      description:
        currentStatus === RevolvingFundReplenishmentStatuses.Approved
          ? "This saved transaction will return to Draft so you can edit it again."
          : "This transaction will be withdrawn from approval so you can edit and submit it again.",
      iconTone: "undo" as const,
      pendingLabel: "Returning to Draft...",
      title: "Return Revolving Fund Replenishment to Draft?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoApproval" ||
    actionOrStatus === "undoApprove" ||
    (actionOrStatus === RevolvingFundReplenishmentStatuses.ForApproval && currentStatus === RevolvingFundReplenishmentStatuses.Approved)
  ) {
    return {
      confirmLabel: "Undo Approval",
      cancelLabel: "Cancel",
      description: `This will undo the approval of ${recordLabel} and return it to For Approval.`,
      iconTone: "undo" as const,
      pendingLabel: "Undoing Approval...",
      title: "Undo Revolving Fund Replenishment Approval?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoDisapproval" ||
    actionOrStatus === "undoDisapprove" ||
    (actionOrStatus === RevolvingFundReplenishmentStatuses.ForApproval && currentStatus === RevolvingFundReplenishmentStatuses.Disapproved)
  ) {
    return {
      confirmLabel: "Undo Disapproval",
      cancelLabel: "Cancel",
      description: `This will undo the disapproval of ${recordLabel} and return it to For Approval for another review.`,
      iconTone: "undo" as const,
      pendingLabel: "Undoing Disapproval...",
      title: "Undo Revolving Fund Replenishment Disapproval?",
      tone: "question" as const,
    };
  }

  if (actionOrStatus === "approve" || actionOrStatus === RevolvingFundReplenishmentStatuses.Approved) {
    return {
      confirmLabel: "Approve",
      cancelLabel: "Cancel",
      description: `This will approve ${recordLabel}.`,
      iconTone: "approve" as const,
      pendingLabel: "Approving...",
      title: "Approve Revolving Fund Replenishment?",
      tone: "success" as const,
    };
  }

  if (actionOrStatus === "disapprove" || actionOrStatus === RevolvingFundReplenishmentStatuses.Disapproved) {
    return {
      confirmLabel: "Disapprove",
      cancelLabel: "Cancel",
      description: `This will mark ${recordLabel} as Disapproved.`,
      iconTone: "cancel" as const,
      pendingLabel: "Disapproving...",
      title: "Disapprove Revolving Fund Replenishment?",
      tone: "danger" as const,
    };
  }

  return {
    confirmLabel: "Cancel Transaction",
    cancelLabel: "Keep Transaction",
    description: "This transaction will be marked Cancelled and removed from active processing.",
    iconTone: "cancel" as const,
    pendingLabel: "Cancelling...",
    title: "Cancel Revolving Fund Replenishment?",
    tone: "warning" as const,
  };
}

export const RevolvingFundReplenishmentRecordStatuses = [
  RevolvingFundReplenishmentStatuses.Approved,
  RevolvingFundReplenishmentStatuses.ForApproval,
  RevolvingFundReplenishmentStatuses.Draft,
  RevolvingFundReplenishmentStatuses.Disapproved,
  RevolvingFundReplenishmentStatuses.Cancelled,
] as const satisfies readonly RevolvingFundReplenishmentStatus[];

export const EditableRevolvingFundReplenishmentStatuses: readonly RevolvingFundReplenishmentStatus[] = [
  RevolvingFundReplenishmentStatuses.Draft,
];

export const RevolvingFundReplenishmentAllStatusFilter = "all";

export const RevolvingFundReplenishmentStatusFilterOptions = [
  { label: "All statuses", value: RevolvingFundReplenishmentAllStatusFilter },
  { label: "Draft", value: RevolvingFundReplenishmentStatuses.Draft },
  { label: "For Approval", value: RevolvingFundReplenishmentStatuses.ForApproval },
  { label: "Approved", value: RevolvingFundReplenishmentStatuses.Approved },
  { label: "Disapproved", value: RevolvingFundReplenishmentStatuses.Disapproved },
  { label: "Cancelled", value: RevolvingFundReplenishmentStatuses.Cancelled },
] as const;
export const RevolvingFundReplenishmentStatusFilters = [
  RevolvingFundReplenishmentAllStatusFilter,
  ...RevolvingFundReplenishmentRecordStatuses,
] as const;
export const RevolvingFundReplenishmentActionTabs: {
  id: RevolvingFundReplenishmentActionTab;
  label: string;
}[] = [
  { id: "details", label: "Replenishment Details" },
  { id: "attachments", label: "File Attachments" },
];
export const RevolvingFundReplenishmentSummaryEntryView: RevolvingFundReplenishmentEntryTab = "summary";
export const RevolvingFundReplenishmentVoucherEntryView: RevolvingFundReplenishmentEntryTab = "summary";

export const RevolvingFundReplenishmentEntryColumnOrder: RevolvingFundReplenishmentEntryColumnId[] = [
  "revolvingFundNo",
  "employee",
  "particulars",
  "grossAmount",
  "responsibilityCenter",
  "revolvingFundDate",
];
export const RevolvingFundReplenishmentDefaultVisibleEntryColumnIds: RevolvingFundReplenishmentEntryColumnId[] = [
  ...RevolvingFundReplenishmentEntryColumnOrder.filter(
    (columnId) => columnId !== "revolvingFundDate" && columnId !== "responsibilityCenter" && columnId !== "responsibilityCenterCode",
  ),
];
export const RevolvingFundReplenishmentEntryColumnLabels: Record<RevolvingFundReplenishmentEntryColumnId, string> = {
  revolvingFundNo: "RF No.",
  revolvingFundDate: "RF Date",
  employeeCode: "Party Code",
  employee: "Requestor Name",
  particulars: "Particulars",
  grossAmount: "Amount",
  responsibilityCenterCode: "Responsibility Code",
  responsibilityCenter: "Responsibility Center",
};
export const RevolvingFundReplenishmentEntryColumnWidths: Record<RevolvingFundReplenishmentEntryColumnId, number> = {
  revolvingFundNo: 180,
  revolvingFundDate: 140,
  employeeCode: 150,
  employee: 240,
  particulars: 240,
  grossAmount: 160,
  responsibilityCenterCode: 180,
  responsibilityCenter: 200,
};
export const RevolvingFundReplenishmentProtectedEntryColumnIds = new Set<RevolvingFundReplenishmentEntryColumnId>([
  "revolvingFundNo",
  "employee",
  "grossAmount",
]);

export const RevolvingFundReplenishmentAccountingColumnOrder: RevolvingFundReplenishmentAccountingColumnId[] = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "supplierName",
  "particulars",
  "revolvingFundNo",
];

export const RevolvingFundReplenishmentDefaultVisibleAccountingColumnIds: RevolvingFundReplenishmentAccountingColumnId[] = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "supplierName",
  "particulars",
];

export const RevolvingFundReplenishmentAccountingColumnLabels: Record<RevolvingFundReplenishmentAccountingColumnId, string> = {
  revolvingFundNo: "Reference No",
  date: "RF Date",
  supplierCode: "Supplier/Payee Code",
  supplierName: "Supplier/Payee Name",
  particulars: "Particulars",
  accountCode: "Account Code",
  accountTitle: "Account Title",
  debit: "Debit",
  credit: "Credit",
};
export const RevolvingFundReplenishmentAccountingColumnWidths: Record<RevolvingFundReplenishmentAccountingColumnId, number> = {
  revolvingFundNo: 130,
  date: 110,
  supplierCode: 150,
  supplierName: 220,
  particulars: 260,
  accountCode: 160,
  accountTitle: 220,
  debit: 105,
  credit: 105,
};
export const RevolvingFundReplenishmentProtectedAccountingColumnIds = new Set<RevolvingFundReplenishmentAccountingColumnId>([
  "accountTitle",
  "debit",
  "credit",
]);

export function canEditRevolvingFundReplenishment(status: RevolvingFundReplenishmentStatus) {
  return EditableRevolvingFundReplenishmentStatuses.includes(status);
}

export const RevolvingFundReplenishmentTablePreferencesStorageKey = "gr8booksneo:revolving-fund-replenishment:table-preferences";
export const RevolvingFundReplenishmentTablePreferencesModuleKey = "cash-disbursements:revolving-fund-replenishment";
export const RevolvingFundReplenishmentDefaultColumnOrder: ColumnOrderState = Object.keys(RevolvingFundReplenishmentColumnLabels);
export const RevolvingFundReplenishmentDefaultSorting: SortingState = [];
