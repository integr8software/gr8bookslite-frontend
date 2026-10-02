import { getModuleRoute } from "@/app/src/data/shared/modules/ModuleCatalogData";
import type {
  RevolvingFundActionMode,
  RevolvingFundActionTab,
  RevolvingFundAccountingColumnId,
  RevolvingFundConfirmationAction,
  RevolvingFundEntryTab,
  RevolvingFundFormStatus,
  RevolvingFundItemColumnId,
  RevolvingFundStatus,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";

export const RevolvingFundLink = getModuleRoute("RF");
export const RevolvingFundAddLink = `${RevolvingFundLink}/add`;
export const getRevolvingFundEditLink = (recordId: string) => `${RevolvingFundLink}/edit/${recordId}`;
export const getRevolvingFundViewLink = (recordId: string) => `${RevolvingFundLink}/view/${recordId}`;

export const RevolvingFundActionModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, RevolvingFundActionMode>;
export const RevolvingFundStorageKey = "cash-disbursement-revolving-fund-records";
export const RevolvingFundPaginationStorageKey = "cash-disbursement-revolving-fund-table";
export const RevolvingFundDetailTablePreferencesStorageKey = "gr8books:revolving-fund:detail-table-preferences-v3";
export const RevolvingFundAccountingTablePreferencesStorageKey = "gr8books:revolving-fund:accounting-table-preferences";
export const RevolvingFundCopyFromSources = ["Revolving Fund"] as const;
export const RevolvingFundColumnLabels = {
  transactionNo: "RF No.",
  documentDate: "Document Date",
  partyCode: "Party Code",
  partyName: "Party Name",
  accountCode: "Default Account Code",
  accountTitle: "Default Account Title",
  currency: "Currency",
  exchangeRate: "Exchange Rate",
  amount: "Gross Amount",
  remarks: "Remarks",
  createdBy: "Created By",
  createdAt: "Date Created",
  updatedBy: "Updated By",
  updatedAt: "Date Modified",
  status: "Status",
  actions: "Actions",
} as const;
export const RevolvingFundDefaultVisibleColumnIds = ["transactionNo", "documentDate", "partyName", "amount", "status", "actions"] as const;
export const RevolvingFundDefaultColumnVisibility = Object.fromEntries(
  Object.keys(RevolvingFundColumnLabels).map((columnId) => [
    columnId,
    RevolvingFundDefaultVisibleColumnIds.includes(columnId as (typeof RevolvingFundDefaultVisibleColumnIds)[number]),
  ]),
);
export const RevolvingFundStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Open: "Open",
  Saved: "Saved",
} as const satisfies Record<string, RevolvingFundFormStatus>;

export const RevolvingFundFormPageCopy = {
  add: {
    title: "Add Revolving Fund",
    description: "Enter revolving fund details and disbursement lines before submitting.",
  },
  edit: {
    title: "Edit Revolving Fund",
    description: "Update revolving fund details, disbursement lines, and supporting files.",
  },
  view: {
    title: "View Revolving Fund",
    description: "Review voucher details, disbursement lines, approval, and supporting files.",
  },
} as const;

export const RevolvingFundConfirmationDialogCopy = {
  save: { title: "Save Revolving Fund?", confirmLabel: "Save and Submit" },
  draft: { title: "Save Revolving Fund as Draft?", confirmLabel: "Save as Draft" },
  approve: { title: "Approve Revolving Fund?", confirmLabel: "Approve" },
  disapprove: { title: "Disapprove Revolving Fund?", confirmLabel: "Disapprove" },
  undoApprove: { title: "Undo Revolving Fund Approval?", confirmLabel: "Undo Approval" },
  undoDisapprove: { title: "Undo Revolving Fund Disapproval?", confirmLabel: "Undo Disapproval" },
  returnDraft: { title: "Return Revolving Fund to Draft?", confirmLabel: "Return to Draft" },
  cancel: { title: "Cancel Revolving Fund?", confirmLabel: "Cancel" },
  uncancelDraft: { title: "Uncancel Revolving Fund?", confirmLabel: "Uncancel" },
  uncancelForApproval: { title: "Uncancel Revolving Fund?", confirmLabel: "Uncancel" },
  uncancelSaved: { title: "Uncancel Revolving Fund?", confirmLabel: "Uncancel" },
  uncancelDisapproved: { title: "Uncancel Revolving Fund?", confirmLabel: "Uncancel" },
} as const;

export const RevolvingFundConfirmationDialogTitles: Record<RevolvingFundConfirmationAction, string> = {
  save: "Save Revolving Fund?",
  draft: "Save Revolving Fund as Draft?",
  approve: "Approve Revolving Fund?",
  disapprove: "Disapprove Revolving Fund?",
  undoApprove: "Undo Approved Revolving Fund?",
  undoDisapprove: "Undo Disapproved Revolving Fund?",
  returnDraft: "Return Revolving Fund to Draft?",
  cancel: "Cancel Revolving Fund?",
  uncancelDraft: "Uncancel Revolving Fund?",
  uncancelForApproval: "Uncancel Revolving Fund?",
  uncancelSaved: "Uncancel Revolving Fund?",
  uncancelDisapproved: "Uncancel Revolving Fund?",
};
export const RevolvingFundConfirmationDialogConfirmLabels: Record<RevolvingFundConfirmationAction, string> = {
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

export function getRevolvingFundStatusDialogCopy(
  action: Exclude<RevolvingFundConfirmationAction, "save" | "draft">,
  recordLabel: string,
  restoreStatus?: RevolvingFundStatus,
) {
  if (action === "approve") {
    return {
      confirmLabel: "Approve Fund",
      description: `This will approve ${recordLabel} and update its status to Saved.`,
      iconTone: "approve" as const,
      pendingLabel: "Approving...",
      title: "Approve Revolving Fund?",
      tone: "success" as const,
    };
  }

  if (action === "disapprove") {
    return {
      confirmLabel: "Disapprove Fund",
      description: `This will mark ${recordLabel} as Disapproved.`,
      iconTone: "disapprove" as const,
      pendingLabel: "Disapproving...",
      title: "Disapprove Revolving Fund?",
      tone: "danger" as const,
    };
  }

  if (action === "undoApprove" || action === "undoDisapprove") {
    const isUndoApproval = action === "undoApprove";
    return {
      confirmLabel: isUndoApproval ? "Undo Approved" : "Undo Disapproved",
      description: isUndoApproval
        ? `This will undo the approval of ${recordLabel} and return it to For Approval.`
        : `This will undo the disapproval of ${recordLabel} and return it to For Approval.`,
      iconTone: "undo" as const,
      pendingLabel: isUndoApproval ? "Undoing Approval..." : "Undoing Disapproval...",
      title: isUndoApproval ? "Undo Approved Revolving Fund?" : "Undo Disapproved Revolving Fund?",
      tone: "question" as const,
    };
  }

  if (action === "returnDraft") {
    return {
      confirmLabel: "Return to Draft",
      description: `This will return ${recordLabel} to Draft so it can be edited.`,
      iconTone: "undo" as const,
      pendingLabel: "Returning to Draft...",
      title: "Return Revolving Fund to Draft?",
      tone: "question" as const,
    };
  }

  if (action.startsWith("uncancel")) {
    const targetStatus = restoreStatus ?? RevolvingFundStatuses.ForApproval;
    return {
      confirmLabel: "Uncancelled",
      description: `This will restore ${recordLabel} to ${targetStatus.toLowerCase()}.`,
      iconTone: "undo" as const,
      pendingLabel: "Restoring...",
      title: "Uncancel Revolving Fund?",
      tone: "question" as const,
    };
  }

  if (action === "cancel") {
    return {
      confirmLabel: "Mark as Cancelled",
      description: `This will mark ${recordLabel} as Cancelled.`,
      iconTone: "cancel" as const,
      pendingLabel: "Cancelling...",
      title: "Cancel Revolving Fund?",
      tone: "warning" as const,
    };
  }

  return {
    confirmLabel: "Undo Cancelled",
    description: `This will undo the cancellation of ${recordLabel}.`,
    iconTone: "undo" as const,
    pendingLabel: "Undoing Cancellation...",
    title: "Undo Cancelled Revolving Fund?",
    tone: "question" as const,
  };
}

export const RevolvingFundRecordStatuses = [
  RevolvingFundStatuses.Saved,
  RevolvingFundStatuses.ForApproval,
  RevolvingFundStatuses.Draft,
  RevolvingFundStatuses.Disapproved,
  RevolvingFundStatuses.Cancelled,
] as const satisfies readonly RevolvingFundStatus[];

export const EditableRevolvingFundStatuses: readonly RevolvingFundStatus[] = [
  RevolvingFundStatuses.Draft,
];
export const RevolvingFundAllStatusFilter = "all";

export const RevolvingFundStatusFilterOptions = [
  { label: "All statuses", value: RevolvingFundAllStatusFilter },
  { label: "Draft", value: RevolvingFundStatuses.Draft },
  { label: "For Approval", value: RevolvingFundStatuses.ForApproval },
  { label: "Saved", value: RevolvingFundStatuses.Saved },
  { label: "Disapproved", value: RevolvingFundStatuses.Disapproved },
  { label: "Cancelled", value: RevolvingFundStatuses.Cancelled },
] as const;
export const RevolvingFundStatusFilters = [RevolvingFundAllStatusFilter, ...RevolvingFundRecordStatuses] as const;
export const RevolvingFundActionTabs: { id: RevolvingFundActionTab; label: string }[] = [
  { id: "details", label: "Fund Details" },
  { id: "attachments", label: "File Attachments" },
];
export const RevolvingFundEntryTabs: { id: RevolvingFundEntryTab; label: string }[] = [
  { id: "items", label: "Revolving Fund Details" },
  { id: "accounting", label: "Accounting Entries" },
];
export const RevolvingFundAccountingEntryTab: RevolvingFundEntryTab = "accounting";
export const RevolvingFundDefaultItemColumnIds: RevolvingFundItemColumnId[] = [
  "disbursementType",
  "particulars",
  "amount",
  "supplierName",
  "vatType",
  "vatPercent",
  "netAmount",
  "vatAmount",
  "ewtCode",
  "ewtPercent",
  "ewtAmount",
  "disburseAmount",
  "responsibilityCenterName",
  "date",
];
export const RevolvingFundDefaultVisibleItemColumnIds: RevolvingFundItemColumnId[] = [
  ...RevolvingFundDefaultItemColumnIds.filter(
    (columnId) => !["vatPercent", "date", "ewtPercent", "responsibilityCenterCode", "responsibilityCenterName"].includes(columnId),
  ),
];
export const RevolvingFundItemColumnLabels: Record<RevolvingFundItemColumnId, string> = {
  disbursementType: "Disbursement Type",
  particulars: "Particulars",
  amount: "Gross Amount",
  supplierCode: "Supplier Code",
  supplierName: "Supplier/Payee Name",
  vatType: "VAT Type",
  vatPercent: "VAT %",
  netAmount: "Net of VAT",
  vatAmount: "VAT Amount",
  date: "Date",
  ewtCode: "ATC",
  ewtPercent: "ATC %",
  ewtAmount: "EWT Amount",
  responsibilityCenterCode: "Responsibility Center Code",
  responsibilityCenterName: "Responsibility Center",
  type: "Disbursement Type",
  disburseAmount: "Amount",
};
export const RevolvingFundItemColumnWidths: Record<RevolvingFundItemColumnId, number> = {
  disbursementType: 220,
  particulars: 240,
  amount: 170,
  supplierCode: 190,
  supplierName: 230,
  vatType: 175,
  vatPercent: 120,
  netAmount: 160,
  vatAmount: 160,
  date: 140,
  ewtCode: 175,
  ewtPercent: 120,
  ewtAmount: 160,
  responsibilityCenterCode: 220,
  responsibilityCenterName: 240,
  type: 220,
  disburseAmount: 165,
};
export const RevolvingFundProtectedItemColumnIds = new Set<RevolvingFundItemColumnId>([
  "disbursementType",
  "amount",
  "supplierName",
  "disburseAmount",
]);
export const RevolvingFundDefaultAccountingColumnIds: RevolvingFundAccountingColumnId[] = [
  "accountTitle",
  "debit",
  "credit",
  "partyName",
  "particulars",
];
export const RevolvingFundDefaultVisibleAccountingColumnIds: RevolvingFundAccountingColumnId[] = [
  ...RevolvingFundDefaultAccountingColumnIds,
];
export const RevolvingFundAccountingColumnLabels: Record<RevolvingFundAccountingColumnId, string> = {
  accountCode: "Account Code",
  accountTitle: "Account Title",
  debit: "Debit",
  credit: "Credit",
  partyCode: "Supplier Code",
  partyName: "Supplier Name",
  particulars: "Particulars",
};
export const RevolvingFundAccountingColumnWidths: Record<RevolvingFundAccountingColumnId, number> = {
  accountCode: 175,
  accountTitle: 240,
  debit: 150,
  credit: 150,
  partyCode: 190,
  partyName: 230,
  particulars: 260,
};
export const RevolvingFundProtectedAccountingColumnIds = new Set<RevolvingFundAccountingColumnId>([
  "accountTitle",
  "debit",
  "credit",
  "particulars",
]);

export function canEditRevolvingFund(status: RevolvingFundStatus) {
  return EditableRevolvingFundStatuses.includes(status);
}
