import type { ColumnOrderState, SortingState } from "@tanstack/react-table";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type {
  RevolvingFundActionMode,
  RevolvingFundActionTab,
  RevolvingFundAccountingColumnId,
  RevolvingFundConfirmationAction,
  RevolvingFundEntryTab,
  RevolvingFundFormStatus,
  RevolvingFundItemColumnId,
  RevolvingFundStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";

export const RevolvingFundLink = getModuleRoute("RF");
export const RevolvingFundAddLink = `${RevolvingFundLink}/add`;
export const getRevolvingFundEditLink = (recordId: string) => `${RevolvingFundLink}/edit/${recordId}`;
export const getRevolvingFundViewLink = (recordId: string) => `${RevolvingFundLink}/view/${recordId}`;

export const RevolvingFundActionModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, RevolvingFundActionMode>;
export const RevolvingFundStorageKey = "cash-disbursements-revolving-fund-records";
export const RevolvingFundPaginationStorageKey = "cash-disbursements-revolving-fund-table";
export const RevolvingFundDetailTablePreferencesStorageKey = "gr8books:revolving-fund:detail-table-preferences-v7";
export const RevolvingFundAccountingTablePreferencesStorageKey = "gr8books:revolving-fund:accounting-table-preferences";
export const RevolvingFundCopyFromSources = ["Revolving Fund"] as const;
export const RevolvingFundColumnLabels = {
  transactionNo: "RF No.",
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
  Approved: "Approved",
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

export const RevolvingFundConfirmationDialogTitles: Record<RevolvingFundConfirmationAction, string> = {
  save: "Save Revolving Fund?",
  draft: "Save Revolving Fund as Draft?",
  approve: "Approve Revolving Fund?",
  disapprove: "Disapprove Revolving Fund?",
  undoApproval: "Undo Revolving Fund Approval?",
  undoDisapproval: "Undo Revolving Fund Disapproval?",
  undoApprove: "Undo Revolving Fund Approval?",
  undoDisapprove: "Undo Revolving Fund Disapproval?",
  returnDraft: "Return Revolving Fund to Draft?",
  uncancel: "Uncancel Revolving Fund?",
  cancel: "Cancel Revolving Fund?",
  deleteDraft: "Delete Revolving Fund Draft?",
};
export const RevolvingFundConfirmationDialogConfirmLabels: Record<RevolvingFundConfirmationAction, string> = {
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

export const RevolvingFundConfirmationDialogCopy = RevolvingFundConfirmationDialogTitles;

export function canApproveRevolvingFund(status: RevolvingFundStatus) {
  return status === RevolvingFundStatuses.ForApproval;
}

export function canDisapproveRevolvingFund(status: RevolvingFundStatus) {
  return status === RevolvingFundStatuses.ForApproval;
}

export function canReturnToDraftRevolvingFund(status: RevolvingFundStatus, _hasApprovalSetup = true) {
  return (
    status === RevolvingFundStatuses.ForApproval ||
    status === RevolvingFundStatuses.Disapproved
  );
}

// Uncancel always returns to Draft for re-approval, with or without an approval rule.
export function canUncancelRevolvingFund(status: RevolvingFundStatus, _hasApprovalSetup = true) {
  return status === RevolvingFundStatuses.Cancelled;
}

// An approved document is final: it can only be cancelled.
export function canUndoApprovalRevolvingFund(_status: RevolvingFundStatus) {
  return false;
}

export function canUndoDisapprovalRevolvingFund(status: RevolvingFundStatus) {
  return status === RevolvingFundStatuses.Disapproved;
}

export function canCancelRevolvingFund(status: RevolvingFundStatus) {
  return (
    status === RevolvingFundStatuses.ForApproval || status === RevolvingFundStatuses.Approved || status === RevolvingFundStatuses.Disapproved
  );
}

export function canDeleteDraftRevolvingFund(status: RevolvingFundStatus) {
  return status === RevolvingFundStatuses.Draft;
}

export function getRevolvingFundStatusDialogCopy(
  actionOrStatus:
    | RevolvingFundStatus
    | "submitApproval"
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
  currentStatus?: RevolvingFundStatus,
) {
  if (actionOrStatus === "submitApproval") {
    return {
      confirmLabel: "Submit",
      cancelLabel: "Keep Draft",
      description: `This will submit ${recordLabel} for approval.`,
      iconTone: "question" as const,
      pendingLabel: "Submitting...",
      title: "Submit Revolving Fund for Approval?",
      tone: "question" as const,
    };
  }

  if (actionOrStatus === "deleteDraft") {
    return {
      confirmLabel: "Delete Draft",
      cancelLabel: "Keep Draft",
      description: "This saved draft will be deleted and removed from the active draft list.",
      iconTone: "cancel" as const,
      pendingLabel: "Deleting Draft...",
      title: "Delete Revolving Fund Draft?",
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
      title: "Uncancel Revolving Fund?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "returnDraft" ||
    (actionOrStatus === RevolvingFundStatuses.Draft && currentStatus !== RevolvingFundStatuses.Draft)
  ) {
    const cancelLabel = currentStatus ? `Keep ${currentStatus}` : "Keep Current Status";
    return {
      confirmLabel: "Return to Draft",
      cancelLabel,
      description:
        currentStatus === RevolvingFundStatuses.Approved
          ? "This saved transaction will return to Draft so you can edit it again."
          : "This transaction will be withdrawn from approval so you can edit and submit it again.",
      iconTone: "undo" as const,
      pendingLabel: "Returning to Draft...",
      title: "Return Revolving Fund to Draft?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoApproval" ||
    actionOrStatus === "undoApprove" ||
    (actionOrStatus === RevolvingFundStatuses.ForApproval && currentStatus === RevolvingFundStatuses.Approved)
  ) {
    return {
      confirmLabel: "Undo Approval",
      cancelLabel: "Cancel",
      description: `This will undo the approval of ${recordLabel} and return it to For Approval.`,
      iconTone: "undo" as const,
      pendingLabel: "Undoing Approval...",
      title: "Undo Revolving Fund Approval?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoDisapproval" ||
    actionOrStatus === "undoDisapprove" ||
    (actionOrStatus === RevolvingFundStatuses.ForApproval && currentStatus === RevolvingFundStatuses.Disapproved)
  ) {
    return {
      confirmLabel: "Undo Disapproval",
      cancelLabel: "Cancel",
      description: `This will undo the disapproval of ${recordLabel} and return it to For Approval for another review.`,
      iconTone: "undo" as const,
      pendingLabel: "Undoing Disapproval...",
      title: "Undo Revolving Fund Disapproval?",
      tone: "question" as const,
    };
  }

  if (actionOrStatus === "approve" || actionOrStatus === RevolvingFundStatuses.Approved) {
    return {
      confirmLabel: "Approve",
      cancelLabel: "Cancel",
      description: `This will approve ${recordLabel}.`,
      iconTone: "approve" as const,
      pendingLabel: "Approving...",
      title: "Approve Revolving Fund?",
      tone: "success" as const,
    };
  }

  if (actionOrStatus === "disapprove" || actionOrStatus === RevolvingFundStatuses.Disapproved) {
    return {
      confirmLabel: "Disapprove",
      cancelLabel: "Cancel",
      description: `This will mark ${recordLabel} as Disapproved.`,
      iconTone: "cancel" as const,
      pendingLabel: "Disapproving...",
      title: "Disapprove Revolving Fund?",
      tone: "danger" as const,
    };
  }

  return {
    confirmLabel: "Cancel Transaction",
    cancelLabel: "Keep Transaction",
    description: "This transaction will be marked Cancelled and removed from active processing.",
    iconTone: "cancel" as const,
    pendingLabel: "Cancelling...",
    title: "Cancel Revolving Fund?",
    tone: "warning" as const,
  };
}

export const RevolvingFundRecordStatuses = [
  RevolvingFundStatuses.Approved,
  RevolvingFundStatuses.ForApproval,
  RevolvingFundStatuses.Draft,
  RevolvingFundStatuses.Disapproved,
  RevolvingFundStatuses.Cancelled,
] as const satisfies readonly RevolvingFundStatus[];

export const EditableRevolvingFundStatuses: readonly RevolvingFundStatus[] = [RevolvingFundStatuses.Draft];
export const RevolvingFundAllStatusFilter = "all";

export const RevolvingFundStatusFilterOptions = [
  { label: "All statuses", value: RevolvingFundAllStatusFilter },
  { label: "Draft", value: RevolvingFundStatuses.Draft },
  { label: "For Approval", value: RevolvingFundStatuses.ForApproval },
  { label: "Approved", value: RevolvingFundStatuses.Approved },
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
  "supplierName",
  "disbursementType",
  "amount",
  "grossAmount",
  "vatType",
  "vatPercent",
  "vatAmount",
  "netAmount",
  "atcTreatment",
  "ewtCode",
  "ewtPercent",
  "ewtAmount",
  "disburseAmount",
  "responsibilityCenterName",
  "particulars",
  "date",
];
export const RevolvingFundDefaultVisibleItemColumnIds: RevolvingFundItemColumnId[] = [
  ...RevolvingFundDefaultItemColumnIds.filter(
    (columnId) => !["vatPercent", "date", "ewtPercent", "responsibilityCenterName"].includes(columnId),
  ),
];
export const RevolvingFundItemColumnLabels: Record<RevolvingFundItemColumnId, string> = {
  disbursementType: "Disbursement Type",
  particulars: "Particulars",
  amount: "Amount",
  grossAmount: "Gross Amount",
  supplierCode: "Supplier/Payee Code",
  supplierName: "Supplier/Payee Name",
  vatType: "VAT Type",
  vatPercent: "VAT %",
  netAmount: "Net of Value Added Tax",
  vatAmount: "VAT Amount",
  date: "Date",
  ewtCode: "EWT Code",
  atcTreatment: "EWT Treatment",
  ewtPercent: "EWT %",
  ewtAmount: "EWT Amount",
  responsibilityCenterCode: "Responsibility Center Code",
  responsibilityCenterName: "Responsibility Center",
  type: "Disbursement Type",
  disburseAmount: "Net Disbursement",
};
export const RevolvingFundItemColumnWidths: Record<RevolvingFundItemColumnId, number> = {
  disbursementType: 155,
  particulars: 220,
  amount: 110,
  grossAmount: 110,
  supplierCode: 100,
  supplierName: 160,
  vatType: 112,
  vatPercent: 70,
  netAmount: 100,
  vatAmount: 100,
  date: 100,
  atcTreatment: 100,
  ewtCode: 110,
  ewtPercent: 70,
  ewtAmount: 120,
  responsibilityCenterCode: 200,
  responsibilityCenterName: 190,
  type: 220,
  disburseAmount: 135,
};
export const RevolvingFundFrozenItemColumnIds = new Set<RevolvingFundItemColumnId>(["supplierName", "disbursementType"]);
export const RevolvingFundProtectedItemColumnIds = new Set<RevolvingFundItemColumnId>([
  "disbursementType",
  "amount",
  "supplierName",
  "disburseAmount",
]);
export const RevolvingFundDefaultAccountingColumnIds: RevolvingFundAccountingColumnId[] = [
  "accountCode",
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
  partyCode: "Supplier/Payee Code",
  partyName: "Supplier/Payee Name",
  particulars: "Particulars",
};
export const RevolvingFundAccountingColumnWidths: Record<RevolvingFundAccountingColumnId, number> = {
  accountCode: 160,
  accountTitle: 220,
  debit: 105,
  credit: 105,
  partyCode: 100,
  partyName: 220,
  particulars: 260,
};
export const RevolvingFundProtectedAccountingColumnIds = new Set<RevolvingFundAccountingColumnId>(["accountTitle", "debit", "credit"]);

export function canEditRevolvingFund(status: RevolvingFundStatus) {
  return EditableRevolvingFundStatuses.includes(status);
}

export const RevolvingFundTablePreferencesStorageKey = "gr8booksneo:revolving-fund:table-preferences";
export const RevolvingFundTablePreferencesModuleKey = "cash-disbursements:revolving-fund";
export const RevolvingFundDefaultColumnOrder: ColumnOrderState = Object.keys(RevolvingFundColumnLabels);
export const RevolvingFundDefaultSorting: SortingState = [];
