import { getModuleRoute } from "@/app/src/data/shared/modules/ModuleCatalogData";
import type {
  PettyCashReplenishmentActionMode,
  PettyCashReplenishmentActionTab,
  PettyCashReplenishmentAccountingColumnId,
  PettyCashReplenishmentConfirmationAction,
  PettyCashReplenishmentEntryColumnId,
  PettyCashReplenishmentEntryTab,
  PettyCashReplenishmentFormStatus,
  PettyCashReplenishmentStatus,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { TransactionOverviewColumnWidths } from "@/app/src/constants/shared/module/TransactionOverviewConstants";

export const PettyCashReplenishmentLink = getModuleRoute("PCR");
export const PettyCashReplenishmentAddLink = `${PettyCashReplenishmentLink}/add`;
export const getPettyCashReplenishmentEditLink = (recordId: string) => `${PettyCashReplenishmentLink}/edit/${recordId}`;
export const getPettyCashReplenishmentViewLink = (recordId: string) => `${PettyCashReplenishmentLink}/view/${recordId}`;

export const PettyCashReplenishmentActionModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, PettyCashReplenishmentActionMode>;
export const PettyCashReplenishmentStorageKey = "cash-disbursement-petty-cash-replenishment-records";
export const PettyCashReplenishmentPaginationStorageKey = "cash-disbursement-petty-cash-replenishment-table";
export const PettyCashReplenishmentDetailTablePreferencesStorageKey = "gr8books:petty-cash-replenishment:detail-table-preferences-v2";
export const PettyCashReplenishmentAccountingTablePreferencesStorageKey = "gr8books:petty-cash-replenishment:accounting-table-preferences";
export const PettyCashReplenishmentColumnLabels = {
  transactionNo: "Replenishment No.",
  documentDate: "Document Date",
  partyCode: "Party Code",
  partyName: "Party Name",
  accountCode: "Default Account Code",
  accountTitle: "Default Account Title",
  currency: "Currency",
  exchangeRate: "Exchange Rate",
  amount: "Replenishment Amount",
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
  partyCode: TransactionOverviewColumnWidths.partyCode,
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
  Saved: "Saved",
} as const satisfies Record<string, PettyCashReplenishmentFormStatus>;
export const PettyCashReplenishmentConfirmationDialogTitles: Record<PettyCashReplenishmentConfirmationAction, string> = {
  save: "Save Petty Cash Replenishment?",
  draft: "Save Petty Cash Replenishment as Draft?",
  approve: "Approve Petty Cash Replenishment?",
  disapprove: "Disapprove Petty Cash Replenishment?",
  undoApprove: "Undo Approved Petty Cash Replenishment?",
  undoDisapprove: "Undo Disapproved Petty Cash Replenishment?",
  returnDraft: "Return Petty Cash Replenishment to Draft?",
  cancel: "Cancel Petty Cash Replenishment?",
  uncancelDraft: "Uncancel Petty Cash Replenishment?",
  uncancelForApproval: "Uncancel Petty Cash Replenishment?",
  uncancelSaved: "Uncancel Petty Cash Replenishment?",
  uncancelDisapproved: "Uncancel Petty Cash Replenishment?",
};
export const PettyCashReplenishmentConfirmationDialogConfirmLabels: Record<PettyCashReplenishmentConfirmationAction, string> = {
  save: "Save and Submit",
  draft: "Save as Draft",
  approve: "Approve",
  disapprove: "Disapprove",
  undoApprove: "Undo Approved",
  undoDisapprove: "Undo Disapproved",
  returnDraft: "Return to Draft",
  cancel: "Cancel",
  uncancelDraft: "Uncancelled",
  uncancelForApproval: "Uncancelled",
  uncancelSaved: "Uncancelled",
  uncancelDisapproved: "Uncancelled",
};

export function getPettyCashReplenishmentStatusDialogCopy(
  action: Exclude<PettyCashReplenishmentConfirmationAction, "save" | "draft">,
  recordLabel: string,
  restoreStatus?: PettyCashReplenishmentStatus,
) {
  if (action === "approve") {
    return {
      confirmLabel: "Approve",
      description: `This will approve ${recordLabel} and update its status to Saved.`,
      iconTone: "approve" as const,
      pendingLabel: "Approving...",
      title: "Approve Petty Cash Replenishment?",
      tone: "success" as const,
    };
  }

  if (action === "disapprove") {
    return {
      confirmLabel: "Disapprove",
      description: `This will mark ${recordLabel} as disapproved.`,
      iconTone: "disapprove" as const,
      pendingLabel: "Disapproving...",
      title: "Disapprove Petty Cash Replenishment?",
      tone: "danger" as const,
    };
  }

  if (action === "undoApprove" || action === "undoDisapprove") {
    const isUndoApproval = action === "undoApprove";
    return {
      confirmLabel: isUndoApproval ? "Undo Approved" : "Undo Disapproved",
      description: `This will return ${recordLabel} to For Approval.`,
      iconTone: "undo" as const,
      pendingLabel: isUndoApproval ? "Undoing Approval..." : "Undoing Disapproval...",
      title: isUndoApproval ? "Undo Approved Petty Cash Replenishment?" : "Undo Disapproved Petty Cash Replenishment?",
      tone: "question" as const,
    };
  }

  if (action === "returnDraft") {
    return {
      confirmLabel: "Return to Draft",
      description: `This will return ${recordLabel} to Draft so it can be edited.`,
      iconTone: "undo" as const,
      pendingLabel: "Returning to Draft...",
      title: "Return Petty Cash Replenishment to Draft?",
      tone: "question" as const,
    };
  }

  if (action.startsWith("uncancel")) {
    const targetStatus = restoreStatus ?? PettyCashReplenishmentStatuses.Draft;
    return {
      confirmLabel: "Uncancelled",
      description: `This will restore ${recordLabel} to ${targetStatus.toLowerCase()}.`,
      iconTone: "undo" as const,
      pendingLabel: "Restoring...",
      title: "Uncancel Petty Cash Replenishment?",
      tone: "question" as const,
    };
  }

  return {
    confirmLabel: "Cancel",
    description: `This will mark ${recordLabel} as cancelled.`,
    iconTone: "cancel" as const,
    pendingLabel: "Cancelling...",
    title: "Cancel Petty Cash Replenishment?",
    tone: "warning" as const,
  };
}

export const PettyCashReplenishmentRecordStatuses = [
  PettyCashReplenishmentStatuses.Saved,
  PettyCashReplenishmentStatuses.ForApproval,
  PettyCashReplenishmentStatuses.Draft,
  PettyCashReplenishmentStatuses.Disapproved,
  PettyCashReplenishmentStatuses.Cancelled,
] as const satisfies readonly PettyCashReplenishmentStatus[];

export const EditablePettyCashReplenishmentStatuses: readonly PettyCashReplenishmentStatus[] = [
  PettyCashReplenishmentStatuses.Draft,
  PettyCashReplenishmentStatuses.Disapproved,
];

export const PettyCashReplenishmentAllStatusFilter = "all";

export const PettyCashReplenishmentStatusFilterOptions = [
  { label: "All statuses", value: PettyCashReplenishmentAllStatusFilter },
  { label: "Draft", value: PettyCashReplenishmentStatuses.Draft },
  { label: "For Approval", value: PettyCashReplenishmentStatuses.ForApproval },
  { label: "Saved", value: PettyCashReplenishmentStatuses.Saved },
  { label: "Disapproved", value: PettyCashReplenishmentStatuses.Disapproved },
  { label: "Cancelled", value: PettyCashReplenishmentStatuses.Cancelled },
] as const;
export const PettyCashReplenishmentStatusFilters = [
  PettyCashReplenishmentAllStatusFilter,
  ...PettyCashReplenishmentRecordStatuses,
] as const;
export const PettyCashReplenishmentActionTabs: {
  id: PettyCashReplenishmentActionTab;
  label: string;
}[] = [
  { id: "details", label: "Replenishment Details" },
  { id: "attachments", label: "File Attachments" },
];
export const PettyCashReplenishmentEntryTabs: { id: PettyCashReplenishmentEntryTab; label: string }[] = [
  { id: "summary", label: "Petty Cash Replenishment Summary" },
];
export const PettyCashReplenishmentSummaryEntryView: PettyCashReplenishmentEntryTab = "summary";
export const PettyCashReplenishmentVoucherEntryView: PettyCashReplenishmentEntryTab = "summary";

export const PettyCashReplenishmentEntryColumnOrder: PettyCashReplenishmentEntryColumnId[] = [
  "pettyCashNo",
  "pettyCashDate",
  "employeeCode",
  "employee",
  "grossAmount",
  "netAmount",
  "vatAmount",
  "ewtAmount",
  "cashReleased",
  "responsibilityCenterCode",
  "responsibilityCenter",
];
export const PettyCashReplenishmentDefaultVisibleEntryColumnIds: PettyCashReplenishmentEntryColumnId[] = [
  "pettyCashNo",
  "pettyCashDate",
  "employeeCode",
  "employee",
  "grossAmount",
  "ewtAmount",
  "cashReleased",
  "responsibilityCenterCode",
  "responsibilityCenter",
];
export const PettyCashReplenishmentEntryColumnLabels: Record<PettyCashReplenishmentEntryColumnId, string> = {
  pettyCashNo: "PCV No.",
  pettyCashDate: "Date",
  employeeCode: "Party Code",
  employee: "Party Name",
  grossAmount: "Gross Amount",
  netAmount: "Net of VAT",
  vatAmount: "VAT Amount",
  ewtAmount: "EWT Amount",
  cashReleased: "Cash Released",
  responsibilityCenterCode: "Responsibility Center Code",
  responsibilityCenter: "Responsibility Center",
};
export const PettyCashReplenishmentEntryColumnWidths: Record<PettyCashReplenishmentEntryColumnId, number> = {
  pettyCashNo: 180,
  pettyCashDate: 140,
  employeeCode: 150,
  employee: 240,
  grossAmount: 160,
  netAmount: 160,
  vatAmount: 150,
  ewtAmount: 150,
  cashReleased: 160,
  responsibilityCenterCode: 180,
  responsibilityCenter: 200,
};
export const PettyCashReplenishmentProtectedEntryColumnIds = new Set<PettyCashReplenishmentEntryColumnId>([
  "pettyCashNo",
  "employee",
  "grossAmount",
  "cashReleased",
]);

export const PettyCashReplenishmentAccountingColumnOrder: PettyCashReplenishmentAccountingColumnId[] = [
  "pettyCashNo",
  "date",
  "supplierCode",
  "supplierName",
  "particulars",
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "responsibilityCenterCode",
  "responsibilityCenter",
];

export const PettyCashReplenishmentDefaultVisibleAccountingColumnIds: PettyCashReplenishmentAccountingColumnId[] = [
  "pettyCashNo",
  "date",
  "supplierCode",
  "supplierName",
  "particulars",
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "responsibilityCenterCode",
  "responsibilityCenter",
];

export const PettyCashReplenishmentAccountingColumnLabels: Record<PettyCashReplenishmentAccountingColumnId, string> = {
  pettyCashNo: "PCV No.",
  date: "Date",
  supplierCode: "Supplier Code",
  supplierName: "Supplier Name",
  particulars: "Particular",
  accountCode: "Account Code",
  accountTitle: "Account Title",
  debit: "Debit",
  credit: "Credit",
  responsibilityCenterCode: "Responsibility Center Code",
  responsibilityCenter: "Responsibility Center",
};
export const PettyCashReplenishmentAccountingColumnWidths: Record<PettyCashReplenishmentAccountingColumnId, number> = {
  pettyCashNo: 170,
  date: 140,
  supplierCode: 150,
  supplierName: 200,
  particulars: 220,
  accountCode: 150,
  accountTitle: 220,
  debit: 140,
  credit: 140,
  responsibilityCenterCode: 180,
  responsibilityCenter: 200,
};
export const PettyCashReplenishmentProtectedAccountingColumnIds = new Set<PettyCashReplenishmentAccountingColumnId>([
  "pettyCashNo",
  "accountTitle",
  "debit",
  "credit",
]);

export function canEditPettyCashReplenishment(status: PettyCashReplenishmentStatus) {
  return EditablePettyCashReplenishmentStatuses.includes(status);
}
