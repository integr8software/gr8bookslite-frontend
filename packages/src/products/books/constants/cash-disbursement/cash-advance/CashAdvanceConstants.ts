import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import { TransactionOverviewColumnWidths } from "@gr8books/frontend/shared/constants/module/TransactionOverviewConstants";
import type { CashAdvanceRefundDocumentType } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import type { ColumnOrderState, VisibilityState } from "@tanstack/react-table";
import type {
  CashAdvanceActionMode,
  CashAdvanceAccountingColumnId,
  CashAdvanceDetailsTab,
  CashAdvanceSubmitConfirmationAction,
  CashAdvanceTab,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { CashAdvanceStatus } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";

export const CashAdvanceLink = getModuleRoute("CA");
export const CashAdvanceRelatedApprovalModules = ["CA", "CV", "DV", "JV", "AR", "CR", "OR"];

export const CashAdvanceRefundDocumentOptions = [
  { value: "AR", label: "Acknowledgement Receipt (AR)" },
  { value: "CR", label: "Collection Receipt (CR)" },
  { value: "OR", label: "Official Receipt (OR)" },
] as const satisfies ReadonlyArray<{ value: CashAdvanceRefundDocumentType; label: string }>;
export const CashAdvanceAddLink = `${CashAdvanceLink}/add`;
export const getCashAdvanceEditLink = (recordId: string) => `${CashAdvanceLink}/edit/${recordId}`;
export const getCashAdvanceViewLink = (recordId: string) => `${CashAdvanceLink}/view/${recordId}`;

export const CashAdvanceActionModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, CashAdvanceActionMode>;

export const CashAdvanceTablePaginationStorageKey = "cash-disbursement-cash-advance";

export const CashAdvanceOverviewColumnWidths = {
  ...TransactionOverviewColumnWidths,
  partyName: 220,
  actions: TransactionOverviewColumnWidths.actions,
} as const;

export const CashAdvanceStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Open: "Open",
  Saved: "Saved",
} as const satisfies Record<string, CashAdvanceStatus>;

export const EditableCashAdvanceStatuses: readonly CashAdvanceStatus[] = [
  CashAdvanceStatuses.Draft,
];

export function canEditCashAdvanceStatus(status: CashAdvanceStatus) {
  return EditableCashAdvanceStatuses.includes(status);
}

export function canApproveCashAdvanceStatus(status: CashAdvanceStatus) {
  return status === CashAdvanceStatuses.ForApproval;
}

export function canDisapproveCashAdvanceStatus(status: CashAdvanceStatus) {
  return status === CashAdvanceStatuses.ForApproval;
}

export function canReturnToDraftCashAdvanceStatus(status: CashAdvanceStatus, hasApprovalSetup = true) {
  return (
    status === CashAdvanceStatuses.ForApproval ||
    status === CashAdvanceStatuses.Disapproved ||
    (!hasApprovalSetup && status === CashAdvanceStatuses.Saved)
  );
}

export function canUncancelCashAdvanceStatus(status: CashAdvanceStatus, hasApprovalSetup = true) {
  return !hasApprovalSetup && status === CashAdvanceStatuses.Cancelled;
}

export function canUndoApprovalCashAdvanceStatus(status: CashAdvanceStatus) {
  return status === CashAdvanceStatuses.Saved;
}

export function canUndoDisapprovalCashAdvanceStatus(status: CashAdvanceStatus) {
  return status === CashAdvanceStatuses.Disapproved;
}

export function canCancelCashAdvanceStatus(status: CashAdvanceStatus) {
  return (
    status === CashAdvanceStatuses.ForApproval ||
    status === CashAdvanceStatuses.Saved ||
    status === CashAdvanceStatuses.Disapproved
  );
}

export function canDeleteDraftCashAdvanceStatus(status: CashAdvanceStatus) {
  return status === CashAdvanceStatuses.Draft;
}

export const CashAdvanceSubmitConfirmationDialogTitles: Record<CashAdvanceSubmitConfirmationAction, string> = {
  save: "Save Cash Advance?",
  draft: "Save Cash Advance as Draft?",
};

export const CashAdvanceSubmitConfirmationDialogConfirmLabels: Record<
  CashAdvanceSubmitConfirmationAction,
  string
> = {
  save: "Save and Submit",
  draft: "Save as Draft",
};

export function getCashAdvanceStatusDialogCopy(
  actionOrStatus:
    | CashAdvanceStatus
    | "approve"
    | "disapprove"
    | "returnDraft"
    | "undoApproval"
    | "undoDisapproval"
    | "cancel"
    | "uncancel"
    | "deleteDraft",
  recordLabel: string,
  currentStatus?: CashAdvanceStatus,
) {
  if (actionOrStatus === "deleteDraft") {
    return {
      confirmLabel: "Delete Draft",
      cancelLabel: "Keep Draft",
      description: "This saved draft will be deleted and removed from the active draft list.",
      iconTone: "cancel" as const,
      pendingLabel: "Deleting Draft...",
      title: "Delete Cash Advance Draft?",
      tone: "danger" as const,
    };
  }

  if (actionOrStatus === "uncancel" || (actionOrStatus === CashAdvanceStatuses.Saved && currentStatus === CashAdvanceStatuses.Cancelled)) {
    return { confirmLabel: "Uncancel", cancelLabel: "Keep Cancelled", description: `Restore ${recordLabel} to Saved?`,
      iconTone: "undo" as const, pendingLabel: "Restoring...", title: "Uncancel Cash Advance?", tone: "question" as const };
  }

  if (
    actionOrStatus === "returnDraft" ||
    (actionOrStatus === CashAdvanceStatuses.Draft && currentStatus !== CashAdvanceStatuses.Draft)
  ) {
    const cancelLabel = currentStatus ? `Keep ${currentStatus}` : "Keep Current Status";
    return {
      confirmLabel: "Return to Draft",
      cancelLabel,
      description: "This transaction will be withdrawn from approval so you can edit and submit it again.",
      iconTone: "undo" as const,
      pendingLabel: "Returning to Draft...",
      title: "Return Cash Advance to Draft?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoApproval" ||
    (actionOrStatus === CashAdvanceStatuses.ForApproval && currentStatus === CashAdvanceStatuses.Saved)
  ) {
    return {
      confirmLabel: "Undo Approval",
      cancelLabel: "Cancel",
      description: `This will return ${recordLabel} to For Approval for another review.`,
      iconTone: "undo" as const,
      pendingLabel: "Undoing Approval...",
      title: "Undo Cash Advance Approval?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoDisapproval" ||
    (actionOrStatus === CashAdvanceStatuses.ForApproval && currentStatus === CashAdvanceStatuses.Disapproved)
  ) {
    return {
      confirmLabel: "Undo Disapproval",
      cancelLabel: "Cancel",
      description: `This will undo the disapproval of ${recordLabel} and return it to For Approval for another review.`,
      iconTone: "undo" as const,
      pendingLabel: "Undoing Disapproval...",
      title: "Undo Cash Advance Disapproval?",
      tone: "question" as const,
    };
  }

  if (actionOrStatus === "approve" || actionOrStatus === CashAdvanceStatuses.Saved) {
    return {
      confirmLabel: "Approve",
      cancelLabel: "Cancel",
      description: `This will approve ${recordLabel}.`,
      iconTone: "approve" as const,
      pendingLabel: "Approving...",
      title: "Approve Cash Advance?",
      tone: "success" as const,
    };
  }

  if (actionOrStatus === "disapprove" || actionOrStatus === CashAdvanceStatuses.Disapproved) {
    return {
      confirmLabel: "Disapprove",
      cancelLabel: "Cancel",
      description: `This will mark ${recordLabel} as Disapproved.`,
      iconTone: "disapprove" as const,
      pendingLabel: "Disapproving...",
      title: "Disapprove Cash Advance?",
      tone: "danger" as const,
    };
  }

  return {
    confirmLabel: "Cancel Transaction",
    cancelLabel: "Keep Transaction",
    description: "This transaction will be marked Cancelled and removed from active processing.",
    iconTone: "cancel" as const,
    pendingLabel: "Cancelling...",
    title: "Cancel Cash Advance?",
    tone: "warning" as const,
  };
}

export const CashAdvanceAllStatusFilter = "all";

export const CashAdvanceDefaultColumnVisibility: VisibilityState = {
  createdAt: false,
  createdBy: false,
  currency: false,
  exchangeRate: false,
  remarks: false,
  updatedAt: false,
  updatedBy: false,
};

export const CashAdvanceDefaultColumnOrder: ColumnOrderState = [
  "transNo",
  "documentDate",
  "partyName",
  "currency",
  "exchangeRate",
  "amount",
  "remarks",
  "createdBy",
  "createdAt",
  "updatedBy",
  "updatedAt",
  "status",
  "actions",
];

export const CashAdvanceStatusFilterOptions = [
  { label: "All statuses", value: CashAdvanceAllStatusFilter },
  { label: "Draft", value: CashAdvanceStatuses.Draft },
  {
    label: "For Approval",
    value: CashAdvanceStatuses.ForApproval,
  },
  {
    label: "Saved",
    value: CashAdvanceStatuses.Saved,
  },
  {
    label: "Disapproved",
    value: CashAdvanceStatuses.Disapproved,
  },
  {
    label: "Cancelled",
    value: CashAdvanceStatuses.Cancelled,
  },
] as const;

export const CashAdvanceRecordStatuses = [
  CashAdvanceStatuses.Draft,
  CashAdvanceStatuses.ForApproval,
  CashAdvanceStatuses.Saved,
  CashAdvanceStatuses.Disapproved,
  CashAdvanceStatuses.Cancelled,
] as const satisfies readonly CashAdvanceStatus[];

export const CashAdvanceStatusFilters = [
  CashAdvanceAllStatusFilter,
  ...CashAdvanceRecordStatuses,
] as const;

export const CashAdvanceDetailsTabs: {
  id: CashAdvanceDetailsTab;
  label: string;
}[] = [
  { id: "details", label: "Cash Advance Details" },
  { id: "attachment", label: "File Attachments" },
];

export const CashAdvanceEntryTabs: {
  id: CashAdvanceTab;
  label: string;
}[] = [
  { id: "items", label: "Item Details" },
  { id: "accounting", label: "Accounting Entries" },
];

export const CashAdvanceItemColumnOrder = [
  "partyName",
  "disbursementTypeId",
  "amount",
  "cashAdvanceLimit",
  "totalCashAdvanced",
  "cashAdvanceBalance",
  "responsibilityCenter",
  "particulars",
];

export const CashAdvanceItemColumnLabels: Record<string, string> = {
  partyName: "Employee Name",
  disbursementTypeId: "Disbursement Type",
  amount: "Cash Advance Amount",
  cashAdvanceLimit: "Cash Advance Limit",
  totalCashAdvanced: "Total Cash Advances",
  cashAdvanceBalance: "Available Cash Advance",
  responsibilityCenter: "Responsibility Center",
  particulars: "Particulars",
};

export const CashAdvanceItemColumnWidths: Record<string, number> = {
  partyName: 220,
  disbursementTypeId: 220,
  amount: 140,
  cashAdvanceLimit: 155,
  totalCashAdvanced: 165,
  cashAdvanceBalance: 155,
  responsibilityCenter: 165,
  particulars: 300,
};

export const CashAdvanceDetailTablePreferencesStorageKey = "gr8books:cash-advance:detail-table-preferences";

export const CashAdvanceDefaultItemColumnIds = CashAdvanceItemColumnOrder.filter(
  (columnId) => columnId !== "disbursementTypeId" && columnId !== "responsibilityCenter",
);

export const CashAdvanceProtectedItemColumnIds = new Set(["partyName", "amount"]);

export const CashAdvanceAccountingTablePreferencesStorageKey = "gr8books:cash-advance:accounting-table-preferences";

export const CashAdvanceDefaultAccountingColumnIds: CashAdvanceAccountingColumnId[] = [
  "partyName",
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "particulars",
];

export const CashAdvanceAccountingColumnLabels: Record<CashAdvanceAccountingColumnId, string> = {
  partyName: "Party Name",
  accountCode: "Account Code",
  accountTitle: "Account Title",
  debit: "Debit",
  credit: "Credit",
  particulars: "Particulars",
};

export const CashAdvanceAccountingColumnWidths: Record<CashAdvanceAccountingColumnId, number> = {
  partyName: 220,
  accountCode: 160,
  accountTitle: 220,
  debit: 105,
  credit: 105,
  particulars: 260,
};

export const CashAdvanceProtectedAccountingColumnIds = new Set<CashAdvanceAccountingColumnId>([
  "accountTitle",
  "debit",
  "credit",
]);
