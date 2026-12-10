import type { ColumnOrderState, SortingState } from "@tanstack/react-table";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type {
  PettyCashReplenishmentActionMode,
  PettyCashReplenishmentAccountingColumnId,
  PettyCashReplenishmentConfirmationAction,
  PettyCashReplenishmentEntryColumnId,
  PettyCashReplenishmentFormStatus,
  PettyCashReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { TransactionOverviewColumnWidths } from "@gr8books/frontend/shared/constants/module/TransactionOverviewConstants";

export const PettyCashReplenishmentLink = getModuleRoute("PCR");
export const PettyCashReplenishmentAddLink = `${PettyCashReplenishmentLink}/add`;
export const getPettyCashReplenishmentEditLink = (recordId: string) => `${PettyCashReplenishmentLink}/edit/${recordId}`;
export const getPettyCashReplenishmentViewLink = (recordId: string) => `${PettyCashReplenishmentLink}/view/${recordId}`;

export const PettyCashReplenishmentActionModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, PettyCashReplenishmentActionMode>;
export const PettyCashReplenishmentStorageKey = "cash-disbursements-petty-cash-replenishment-records";
export const PettyCashReplenishmentPaginationStorageKey = "cash-disbursements-petty-cash-replenishment-table";
export const PettyCashReplenishmentDetailTablePreferencesStorageKey = "gr8books:petty-cash-replenishment:detail-table-preferences-v3";
export const PettyCashReplenishmentAccountingTablePreferencesStorageKey = "gr8books:petty-cash-replenishment:accounting-table-preferences";
export const PettyCashReplenishmentColumnLabels = {
  transactionNo: "Replenishment No.",
  documentDate: "Document Date",
  partyName: "Custodian Name",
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
export const PettyCashReplenishmentOverviewColumnWidths: Record<keyof typeof PettyCashReplenishmentColumnLabels, number> = {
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
export const PettyCashReplenishmentDefaultVisibleColumnIds = [
  "transactionNo",
  "documentDate",
  "partyName",
  "amount",
  "status",
  "actions",
] as const;
export const PettyCashReplenishmentDefaultColumnVisibility = Object.fromEntries(
  Object.keys(PettyCashReplenishmentColumnLabels).map((columnId) => [
    columnId,
    PettyCashReplenishmentDefaultVisibleColumnIds.includes(columnId as (typeof PettyCashReplenishmentDefaultVisibleColumnIds)[number]),
  ]),
);
export const PettyCashReplenishmentStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Open: "Open",
  Approved: "Approved",
} as const satisfies Record<string, PettyCashReplenishmentFormStatus>;
export const PettyCashReplenishmentConfirmationDialogTitles: Record<PettyCashReplenishmentConfirmationAction, string> = {
  save: "Save Petty Cash Replenishment?",
  draft: "Save Petty Cash Replenishment as Draft?",
  approve: "Approve Petty Cash Replenishment?",
  disapprove: "Disapprove Petty Cash Replenishment?",
  undoApproval: "Undo Petty Cash Replenishment Approval?",
  undoDisapproval: "Undo Petty Cash Replenishment Disapproval?",
  undoApprove: "Undo Petty Cash Replenishment Approval?",
  undoDisapprove: "Undo Petty Cash Replenishment Disapproval?",
  returnDraft: "Return Petty Cash Replenishment to Draft?",
  uncancel: "Uncancel Petty Cash Replenishment?",
  cancel: "Cancel Petty Cash Replenishment?",
  deleteDraft: "Delete Petty Cash Replenishment Draft?",
};
export const PettyCashReplenishmentConfirmationDialogConfirmLabels: Record<PettyCashReplenishmentConfirmationAction, string> = {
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

export function canApprovePettyCashReplenishment(status: PettyCashReplenishmentStatus) {
  return status === PettyCashReplenishmentStatuses.ForApproval;
}

export function canDisapprovePettyCashReplenishment(status: PettyCashReplenishmentStatus) {
  return status === PettyCashReplenishmentStatuses.ForApproval;
}

export function canReturnToDraftPettyCashReplenishment(status: PettyCashReplenishmentStatus, _hasApprovalSetup = true) {
  return (
    status === PettyCashReplenishmentStatuses.ForApproval ||
    status === PettyCashReplenishmentStatuses.Disapproved
  );
}

// Uncancel always returns to Draft for re-approval, with or without an approval rule.
export function canUncancelPettyCashReplenishment(status: PettyCashReplenishmentStatus, _hasApprovalSetup = true) {
  return status === PettyCashReplenishmentStatuses.Cancelled;
}

// An approved document is final: it can only be cancelled.
export function canUndoApprovalPettyCashReplenishment(_status: PettyCashReplenishmentStatus) {
  return false;
}

export function canUndoDisapprovalPettyCashReplenishment(status: PettyCashReplenishmentStatus) {
  return status === PettyCashReplenishmentStatuses.Disapproved;
}

export function canCancelPettyCashReplenishment(status: PettyCashReplenishmentStatus) {
  return (
    status === PettyCashReplenishmentStatuses.ForApproval ||
    status === PettyCashReplenishmentStatuses.Approved ||
    status === PettyCashReplenishmentStatuses.Disapproved
  );
}

export function canDeleteDraftPettyCashReplenishment(status: PettyCashReplenishmentStatus) {
  return status === PettyCashReplenishmentStatuses.Draft;
}

export function getPettyCashReplenishmentStatusDialogCopy(
  actionOrStatus:
    | PettyCashReplenishmentStatus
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
  currentStatus?: PettyCashReplenishmentStatus,
) {
  if (actionOrStatus === "deleteDraft") {
    return {
      confirmLabel: "Delete Draft",
      cancelLabel: "Keep Draft",
      description: "This saved draft will be deleted and removed from the active draft list.",
      iconTone: "error" as const,
      pendingLabel: "Deleting Draft...",
      title: "Delete Petty Cash Replenishment Draft?",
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
      title: "Uncancel Petty Cash Replenishment?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "returnDraft" ||
    (actionOrStatus === PettyCashReplenishmentStatuses.Draft && currentStatus !== PettyCashReplenishmentStatuses.Draft)
  ) {
    const cancelLabel = currentStatus ? `Keep ${currentStatus}` : "Keep Current Status";
    return {
      confirmLabel: "Return to Draft",
      cancelLabel,
      description:
        currentStatus === PettyCashReplenishmentStatuses.Approved
          ? "This saved transaction will return to Draft so you can edit it again."
          : "This transaction will be withdrawn from approval so you can edit and submit it again.",
      iconTone: "undo" as const,
      pendingLabel: "Returning to Draft...",
      title: "Return Petty Cash Replenishment to Draft?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoApproval" ||
    actionOrStatus === "undoApprove" ||
    (actionOrStatus === PettyCashReplenishmentStatuses.ForApproval && currentStatus === PettyCashReplenishmentStatuses.Approved)
  ) {
    return {
      confirmLabel: "Undo Approval",
      cancelLabel: "Cancel",
      description: `This will undo the approval of ${recordLabel} and return it to For Approval.`,
      iconTone: "undo" as const,
      pendingLabel: "Undoing Approval...",
      title: "Undo Petty Cash Replenishment Approval?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoDisapproval" ||
    actionOrStatus === "undoDisapprove" ||
    (actionOrStatus === PettyCashReplenishmentStatuses.ForApproval && currentStatus === PettyCashReplenishmentStatuses.Disapproved)
  ) {
    return {
      confirmLabel: "Undo Disapproval",
      cancelLabel: "Cancel",
      description: `This will undo the disapproval of ${recordLabel} and return it to For Approval for another review.`,
      iconTone: "undo" as const,
      pendingLabel: "Undoing Disapproval...",
      title: "Undo Petty Cash Replenishment Disapproval?",
      tone: "question" as const,
    };
  }

  if (actionOrStatus === "approve" || actionOrStatus === PettyCashReplenishmentStatuses.Approved) {
    return {
      confirmLabel: "Approve",
      cancelLabel: "Cancel",
      description: `This will approve ${recordLabel}.`,
      iconTone: "approve" as const,
      pendingLabel: "Approving...",
      title: "Approve Petty Cash Replenishment?",
      tone: "success" as const,
    };
  }

  if (actionOrStatus === "disapprove" || actionOrStatus === PettyCashReplenishmentStatuses.Disapproved) {
    return {
      confirmLabel: "Disapprove",
      cancelLabel: "Cancel",
      description: `This will mark ${recordLabel} as Disapproved.`,
      iconTone: "cancel" as const,
      pendingLabel: "Disapproving...",
      title: "Disapprove Petty Cash Replenishment?",
      tone: "danger" as const,
    };
  }

  return {
    confirmLabel: "Cancel Transaction",
    cancelLabel: "Keep Transaction",
    description: "This transaction will be marked Cancelled and removed from active processing.",
    iconTone: "cancel" as const,
    pendingLabel: "Cancelling...",
    title: "Cancel Petty Cash Replenishment?",
    tone: "warning" as const,
  };
}

export const PettyCashReplenishmentRecordStatuses = [
  PettyCashReplenishmentStatuses.Approved,
  PettyCashReplenishmentStatuses.ForApproval,
  PettyCashReplenishmentStatuses.Draft,
  PettyCashReplenishmentStatuses.Disapproved,
  PettyCashReplenishmentStatuses.Cancelled,
] as const satisfies readonly PettyCashReplenishmentStatus[];

export const EditablePettyCashReplenishmentStatuses: readonly PettyCashReplenishmentStatus[] = [PettyCashReplenishmentStatuses.Draft];

export const PettyCashReplenishmentAllStatusFilter = "all";

export const PettyCashReplenishmentStatusFilterOptions = [
  { label: "All statuses", value: PettyCashReplenishmentAllStatusFilter },
  { label: "Draft", value: PettyCashReplenishmentStatuses.Draft },
  { label: "For Approval", value: PettyCashReplenishmentStatuses.ForApproval },
  { label: "Approved", value: PettyCashReplenishmentStatuses.Approved },
  { label: "Disapproved", value: PettyCashReplenishmentStatuses.Disapproved },
  { label: "Cancelled", value: PettyCashReplenishmentStatuses.Cancelled },
] as const;
export const PettyCashReplenishmentStatusFilters = [
  PettyCashReplenishmentAllStatusFilter,
  ...PettyCashReplenishmentRecordStatuses,
] as const;
export const PettyCashReplenishmentEntryColumnOrder: PettyCashReplenishmentEntryColumnId[] = [
  "pettyCashNo",
  "employee",
  "particulars",
  "grossAmount",
  "responsibilityCenter",
  "pettyCashDate",
];
export const PettyCashReplenishmentDefaultVisibleEntryColumnIds: PettyCashReplenishmentEntryColumnId[] = [
  ...PettyCashReplenishmentEntryColumnOrder.filter((columnId) => columnId !== "pettyCashDate" && columnId !== "responsibilityCenter"),
];
export const PettyCashReplenishmentEntryColumnLabels: Record<PettyCashReplenishmentEntryColumnId, string> = {
  pettyCashNo: "PCV No.",
  pettyCashDate: "PCV Date",
  employee: "Requestor Name",
  particulars: "Particulars",
  grossAmount: "Amount",
  responsibilityCenter: "Responsibility Center",
};
export const PettyCashReplenishmentEntryColumnWidths: Record<PettyCashReplenishmentEntryColumnId, number> = {
  pettyCashNo: 180,
  pettyCashDate: 140,
  employee: 240,
  particulars: 240,
  grossAmount: 160,
  responsibilityCenter: 200,
};
export const PettyCashReplenishmentProtectedEntryColumnIds = new Set<PettyCashReplenishmentEntryColumnId>([
  "pettyCashNo",
  "employee",
  "grossAmount",
]);

export const PettyCashReplenishmentAccountingColumnOrder: PettyCashReplenishmentAccountingColumnId[] = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "supplierName",
  "particulars",
  "pettyCashNo",
];

export const PettyCashReplenishmentDefaultVisibleAccountingColumnIds: PettyCashReplenishmentAccountingColumnId[] = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "supplierName",
  "particulars",
];

export const PettyCashReplenishmentAccountingColumnLabels: Record<PettyCashReplenishmentAccountingColumnId, string> = {
  pettyCashNo: "Reference No",
  date: "PCV Date",
  supplierName: "Supplier/Payee Name",
  particulars: "Particulars",
  accountCode: "Account Code",
  accountTitle: "Account Title",
  debit: "Debit",
  credit: "Credit",
};
export const PettyCashReplenishmentAccountingColumnWidths: Record<PettyCashReplenishmentAccountingColumnId, number> = {
  pettyCashNo: 130,
  date: 110,
  supplierName: 220,
  particulars: 260,
  accountCode: 160,
  accountTitle: 220,
  debit: 105,
  credit: 105,
};
export const PettyCashReplenishmentProtectedAccountingColumnIds = new Set<PettyCashReplenishmentAccountingColumnId>([
  "accountTitle",
  "debit",
  "credit",
]);

export function canEditPettyCashReplenishment(status: PettyCashReplenishmentStatus) {
  return EditablePettyCashReplenishmentStatuses.includes(status);
}

export const PettyCashReplenishmentTablePreferencesStorageKey = "gr8booksneo:petty-cash-replenishment:table-preferences";
export const PettyCashReplenishmentTablePreferencesModuleKey = "cash-disbursements:petty-cash-replenishment";
export const PettyCashReplenishmentDefaultColumnOrder: ColumnOrderState = Object.keys(PettyCashReplenishmentColumnLabels);
export const PettyCashReplenishmentDefaultSorting: SortingState = [];
