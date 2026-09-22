import { getModuleRoute } from "@/app/src/data/shared/modules/ModuleCatalogData";
import type {
  RevolvingFundReplenishmentActionMode,
  RevolvingFundReplenishmentActionTab,
  RevolvingFundReplenishmentAccountingColumnId,
  RevolvingFundReplenishmentConfirmationAction,
  RevolvingFundReplenishmentEntryColumnId,
  RevolvingFundReplenishmentEntryTab,
  RevolvingFundReplenishmentFormStatus,
  RevolvingFundReplenishmentStatus,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { TransactionOverviewColumnWidths } from "@/app/src/constants/shared/module/TransactionOverviewConstants";

export const RevolvingFundReplenishmentLink = getModuleRoute("RFR");
export const RevolvingFundReplenishmentAddLink = `${RevolvingFundReplenishmentLink}/add`;
export const getRevolvingFundReplenishmentEditLink = (recordId: string) => `${RevolvingFundReplenishmentLink}/edit/${recordId}`;
export const getRevolvingFundReplenishmentViewLink = (recordId: string) => `${RevolvingFundReplenishmentLink}/view/${recordId}`;

export const RevolvingFundReplenishmentActionModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, RevolvingFundReplenishmentActionMode>;
export const RevolvingFundReplenishmentStorageKey = "cash-disbursement-revolving-fund-replenishment-records";
export const RevolvingFundReplenishmentPaginationStorageKey = "cash-disbursement-revolving-fund-replenishment-table";
export const RevolvingFundReplenishmentDetailTablePreferencesStorageKey = "gr8books:revolving-fund-replenishment:detail-table-preferences-v3";
export const RevolvingFundReplenishmentAccountingTablePreferencesStorageKey = "gr8books:revolving-fund-replenishment:accounting-table-preferences-v2";
export const RevolvingFundReplenishmentColumnLabels = {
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
export const RevolvingFundReplenishmentOverviewColumnWidths: Record<keyof typeof RevolvingFundReplenishmentColumnLabels, number> = {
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
    RevolvingFundReplenishmentDefaultVisibleColumnIds.includes(columnId as (typeof RevolvingFundReplenishmentDefaultVisibleColumnIds)[number]),
  ]),
);
export const RevolvingFundReplenishmentStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Open: "Open",
  Saved: "Saved",
} as const satisfies Record<string, RevolvingFundReplenishmentFormStatus>;
export const RevolvingFundReplenishmentConfirmationDialogTitles: Record<RevolvingFundReplenishmentConfirmationAction, string> = {
  save: "Save Revolving Fund Replenishment?",
  draft: "Save Revolving Fund Replenishment as Draft?",
  approve: "Approve Revolving Fund Replenishment?",
  disapprove: "Disapprove Revolving Fund Replenishment?",
  undoApprove: "Undo Approved Revolving Fund Replenishment?",
  undoDisapprove: "Undo Disapproved Revolving Fund Replenishment?",
  returnDraft: "Return Revolving Fund Replenishment to Draft?",
  cancel: "Cancel Revolving Fund Replenishment?",
  uncancelDraft: "Uncancel Revolving Fund Replenishment?",
  uncancelForApproval: "Uncancel Revolving Fund Replenishment?",
  uncancelSaved: "Uncancel Revolving Fund Replenishment?",
  uncancelDisapproved: "Uncancel Revolving Fund Replenishment?",
};
export const RevolvingFundReplenishmentConfirmationDialogConfirmLabels: Record<RevolvingFundReplenishmentConfirmationAction, string> = {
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

export function getRevolvingFundReplenishmentStatusDialogCopy(
  action: Exclude<RevolvingFundReplenishmentConfirmationAction, "save" | "draft">,
  recordLabel: string,
  restoreStatus?: RevolvingFundReplenishmentStatus,
) {
  if (action === "approve") {
    return {
      confirmLabel: "Approve",
      description: `This will approve ${recordLabel} and update its status to Saved.`,
      iconTone: "approve" as const,
      pendingLabel: "Approving...",
      title: "Approve Revolving Fund Replenishment?",
      tone: "success" as const,
    };
  }

  if (action === "disapprove") {
    return {
      confirmLabel: "Disapprove",
      description: `This will mark ${recordLabel} as disapproved.`,
      iconTone: "disapprove" as const,
      pendingLabel: "Disapproving...",
      title: "Disapprove Revolving Fund Replenishment?",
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
      title: isUndoApproval ? "Undo Approved Revolving Fund Replenishment?" : "Undo Disapproved Revolving Fund Replenishment?",
      tone: "question" as const,
    };
  }

  if (action === "returnDraft") {
    return {
      confirmLabel: "Return to Draft",
      description: `This will return ${recordLabel} to Draft so it can be edited.`,
      iconTone: "undo" as const,
      pendingLabel: "Returning to Draft...",
      title: "Return Revolving Fund Replenishment to Draft?",
      tone: "question" as const,
    };
  }

  if (action.startsWith("uncancel")) {
    const targetStatus = restoreStatus ?? RevolvingFundReplenishmentStatuses.Draft;
    return {
      confirmLabel: "Uncancelled",
      description: `This will restore ${recordLabel} to ${targetStatus.toLowerCase()}.`,
      iconTone: "undo" as const,
      pendingLabel: "Restoring...",
      title: "Uncancel Revolving Fund Replenishment?",
      tone: "question" as const,
    };
  }

  return {
    confirmLabel: "Cancel",
    description: `This will mark ${recordLabel} as cancelled.`,
    iconTone: "cancel" as const,
    pendingLabel: "Cancelling...",
    title: "Cancel Revolving Fund Replenishment?",
    tone: "warning" as const,
  };
}

export const RevolvingFundReplenishmentRecordStatuses = [
  RevolvingFundReplenishmentStatuses.Saved,
  RevolvingFundReplenishmentStatuses.ForApproval,
  RevolvingFundReplenishmentStatuses.Draft,
  RevolvingFundReplenishmentStatuses.Disapproved,
  RevolvingFundReplenishmentStatuses.Cancelled,
] as const satisfies readonly RevolvingFundReplenishmentStatus[];

export const EditableRevolvingFundReplenishmentStatuses: readonly RevolvingFundReplenishmentStatus[] = [
  RevolvingFundReplenishmentStatuses.Draft,
  RevolvingFundReplenishmentStatuses.Disapproved,
];

export const RevolvingFundReplenishmentAllStatusFilter = "all";

export const RevolvingFundReplenishmentStatusFilterOptions = [
  { label: "All statuses", value: RevolvingFundReplenishmentAllStatusFilter },
  { label: "Draft", value: RevolvingFundReplenishmentStatuses.Draft },
  { label: "For Approval", value: RevolvingFundReplenishmentStatuses.ForApproval },
  { label: "Saved", value: RevolvingFundReplenishmentStatuses.Saved },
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
export const RevolvingFundReplenishmentEntryTabs: { id: RevolvingFundReplenishmentEntryTab; label: string }[] = [
  { id: "summary", label: "Revolving Fund Replenishment Summary" },
  { id: "accounting", label: "Accounting Entries" },
];
export const RevolvingFundReplenishmentSummaryEntryView: RevolvingFundReplenishmentEntryTab = "summary";
export const RevolvingFundReplenishmentVoucherEntryView: RevolvingFundReplenishmentEntryTab = "summary";

export const RevolvingFundReplenishmentEntryColumnOrder: RevolvingFundReplenishmentEntryColumnId[] = [
  "revolvingFundNo",
  "revolvingFundDate",
  "employeeCode",
  "employee",
  "grossAmount",
  "responsibilityCenterCode",
  "responsibilityCenter",
];
export const RevolvingFundReplenishmentDefaultVisibleEntryColumnIds: RevolvingFundReplenishmentEntryColumnId[] = [
  "revolvingFundNo",
  "revolvingFundDate",
  "employee",
  "grossAmount",
];
export const RevolvingFundReplenishmentEntryColumnLabels: Record<RevolvingFundReplenishmentEntryColumnId, string> = {
  revolvingFundNo: "RF No.",
  revolvingFundDate: "RF Date",
  employeeCode: "Party Code",
  employee: "Party Name",
  grossAmount: "Amount",
  responsibilityCenterCode: "Responsibility Code",
  responsibilityCenter: "Responsibility Name",
};
export const RevolvingFundReplenishmentEntryColumnWidths: Record<RevolvingFundReplenishmentEntryColumnId, number> = {
  revolvingFundNo: 180,
  revolvingFundDate: 140,
  employeeCode: 150,
  employee: 240,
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
  "revolvingFundNo",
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

export const RevolvingFundReplenishmentDefaultVisibleAccountingColumnIds: RevolvingFundReplenishmentAccountingColumnId[] = [
  "revolvingFundNo",
  "date",
  "supplierName",
  "particulars",
  "accountTitle",
  "debit",
  "credit",
];

export const RevolvingFundReplenishmentAccountingColumnLabels: Record<RevolvingFundReplenishmentAccountingColumnId, string> = {
  revolvingFundNo: "RF No.",
  date: "RF Date",
  supplierCode: "Supplier/Payee Code",
  supplierName: "Supplier/Payee Name",
  particulars: "Particulars",
  accountCode: "Account Code",
  accountTitle: "Account Title",
  debit: "Debit",
  credit: "Credit",
  responsibilityCenterCode: "Responsibility Center Code",
  responsibilityCenter: "Responsibility Center Name",
};
export const RevolvingFundReplenishmentAccountingColumnWidths: Record<RevolvingFundReplenishmentAccountingColumnId, number> = {
  revolvingFundNo: 170,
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
export const RevolvingFundReplenishmentProtectedAccountingColumnIds = new Set<RevolvingFundReplenishmentAccountingColumnId>([
  "revolvingFundNo",
  "supplierName",
  "accountTitle",
  "debit",
  "credit",
]);

export function canEditRevolvingFundReplenishment(status: RevolvingFundReplenishmentStatus) {
  return EditableRevolvingFundReplenishmentStatuses.includes(status);
}
