import { getModuleRoute } from "@/app/src/data/shared/modules/ModuleCatalogData";
import type {
  PettyCashVoucherActionMode,
  PettyCashVoucherActionTab,
  PettyCashVoucherAccountingColumnId,
  PettyCashVoucherConfirmationAction,
  PettyCashVoucherEntryTab,
  PettyCashVoucherFormStatus,
  PettyCashVoucherItemColumnId,
  PettyCashVoucherStatus,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";

export const PettyCashVoucherLink = getModuleRoute("PCV");
export const PettyCashVoucherAddLink = `${PettyCashVoucherLink}/add`;
export const getPettyCashVoucherEditLink = (recordId: string) => `${PettyCashVoucherLink}/edit/${recordId}`;
export const getPettyCashVoucherViewLink = (recordId: string) => `${PettyCashVoucherLink}/view/${recordId}`;

export const PettyCashVoucherActionModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, PettyCashVoucherActionMode>;
export const PettyCashVoucherStorageKey = "cash-disbursement-petty-cash-voucher-records";
export const PettyCashVoucherPaginationStorageKey = "cash-disbursement-petty-cash-voucher-table";
export const PettyCashVoucherDetailTablePreferencesStorageKey = "gr8books:petty-cash-voucher:detail-table-preferences-v2";
export const PettyCashVoucherAccountingTablePreferencesStorageKey = "gr8books:petty-cash-voucher:accounting-table-preferences";
export const PettyCashVoucherCopyFromSources = ["Petty Cash Voucher"] as const;
export const PettyCashVoucherColumnLabels = {
  transactionNo: "PCV No.",
  documentDate: "Document Date",
  partyCode: "Party Code",
  partyName: "Party Name",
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
export const PettyCashVoucherDefaultVisibleColumnIds = [
  "transactionNo",
  "documentDate",
  "partyName",
  "remarks",
  "amount",
  "status",
  "actions",
] as const;
export const PettyCashVoucherDefaultColumnVisibility = Object.fromEntries(
  Object.keys(PettyCashVoucherColumnLabels).map((columnId) => [
    columnId,
    PettyCashVoucherDefaultVisibleColumnIds.includes(columnId as (typeof PettyCashVoucherDefaultVisibleColumnIds)[number]),
  ]),
);
export const PettyCashVoucherStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Open: "Open",
  Saved: "Saved",
} as const satisfies Record<string, PettyCashVoucherFormStatus>;
export const PettyCashVoucherConfirmationDialogTitles: Record<PettyCashVoucherConfirmationAction, string> = {
  save: "Save Petty Cash Voucher?",
  draft: "Save Petty Cash Voucher as Draft?",
  approve: "Approve Petty Cash Voucher?",
  disapprove: "Disapprove Petty Cash Voucher?",
  undoApprove: "Undo Approved Petty Cash Voucher?",
  undoDisapprove: "Undo Disapproved Petty Cash Voucher?",
  returnDraft: "Return Petty Cash Voucher to Draft?",
  cancel: "Cancel Petty Cash Voucher?",
  uncancelDraft: "Uncancel Petty Cash Voucher?",
  uncancelForApproval: "Uncancel Petty Cash Voucher?",
  uncancelSaved: "Uncancel Petty Cash Voucher?",
  uncancelDisapproved: "Uncancel Petty Cash Voucher?",
};
export const PettyCashVoucherConfirmationDialogConfirmLabels: Record<PettyCashVoucherConfirmationAction, string> = {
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

export function getPettyCashVoucherStatusDialogCopy(
  action: Exclude<PettyCashVoucherConfirmationAction, "save" | "draft">,
  recordLabel: string,
  restoreStatus?: PettyCashVoucherStatus,
) {
  if (action === "approve") {
    return {
      confirmLabel: "Approve Voucher",
      description: `This will approve ${recordLabel} and update its status to Saved.`,
      iconTone: "approve" as const,
      pendingLabel: "Approving...",
      title: "Approve Petty Cash Voucher?",
      tone: "success" as const,
    };
  }

  if (action === "disapprove") {
    return {
      confirmLabel: "Disapprove Voucher",
      description: `This will mark ${recordLabel} as Disapproved.`,
      iconTone: "disapprove" as const,
      pendingLabel: "Disapproving...",
      title: "Disapprove Petty Cash Voucher?",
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
      title: isUndoApproval ? "Undo Approved Petty Cash Voucher?" : "Undo Disapproved Petty Cash Voucher?",
      tone: "question" as const,
    };
  }

  if (action === "returnDraft") {
    return {
      confirmLabel: "Return to Draft",
      description: `This will return ${recordLabel} to Draft so it can be edited.`,
      iconTone: "undo" as const,
      pendingLabel: "Returning to Draft...",
      title: "Return Petty Cash Voucher to Draft?",
      tone: "question" as const,
    };
  }

  if (action.startsWith("uncancel")) {
    const targetStatus = restoreStatus ?? PettyCashVoucherStatuses.ForApproval;
    return {
      confirmLabel: "Uncancelled",
      description: `This will restore ${recordLabel} to ${targetStatus.toLowerCase()}.`,
      iconTone: "undo" as const,
      pendingLabel: "Restoring...",
      title: "Uncancel Petty Cash Voucher?",
      tone: "question" as const,
    };
  }

  if (action === "cancel") {
    return {
      confirmLabel: "Mark as Cancelled",
      description: `This will mark ${recordLabel} as Cancelled.`,
      iconTone: "cancel" as const,
      pendingLabel: "Cancelling...",
      title: "Cancel Petty Cash Voucher?",
      tone: "warning" as const,
    };
  }

  return {
    confirmLabel: "Undo Cancelled",
    description: `This will undo the cancellation of ${recordLabel}.`,
    iconTone: "undo" as const,
    pendingLabel: "Undoing Cancellation...",
    title: "Undo Cancelled Petty Cash Voucher?",
    tone: "question" as const,
  };
}

export const PettyCashVoucherRecordStatuses = [
  PettyCashVoucherStatuses.Saved,
  PettyCashVoucherStatuses.ForApproval,
  PettyCashVoucherStatuses.Draft,
  PettyCashVoucherStatuses.Disapproved,
  PettyCashVoucherStatuses.Cancelled,
] as const satisfies readonly PettyCashVoucherStatus[];

export const EditablePettyCashVoucherStatuses: readonly PettyCashVoucherStatus[] = [
  PettyCashVoucherStatuses.Draft,
];
export const PettyCashVoucherAllStatusFilter = "all";

export const PettyCashVoucherStatusFilterOptions = [
  { label: "All statuses", value: PettyCashVoucherAllStatusFilter },
  { label: "Draft", value: PettyCashVoucherStatuses.Draft },
  { label: "For Approval", value: PettyCashVoucherStatuses.ForApproval },
  { label: "Saved", value: PettyCashVoucherStatuses.Saved },
  { label: "Disapproved", value: PettyCashVoucherStatuses.Disapproved },
  { label: "Cancelled", value: PettyCashVoucherStatuses.Cancelled },
] as const;
export const PettyCashVoucherStatusFilters = [PettyCashVoucherAllStatusFilter, ...PettyCashVoucherRecordStatuses] as const;
export const PettyCashVoucherActionTabs: { id: PettyCashVoucherActionTab; label: string }[] = [
  { id: "details", label: "Voucher Details" },
  { id: "attachments", label: "File Attachments" },
];
export const PettyCashVoucherEntryTabs: { id: PettyCashVoucherEntryTab; label: string }[] = [
  { id: "items", label: "Petty Cash Details" },
  { id: "accounting", label: "Accounting Entries" },
];
export const PettyCashVoucherAccountingEntryTab: PettyCashVoucherEntryTab = "accounting";
export const PettyCashVoucherDefaultItemColumnIds: PettyCashVoucherItemColumnId[] = [
  "disbursementType",
  "particulars",
  "amount",
  "supplierCode",
  "supplierName",
  "vatType",
  "vatPercent",
  "netAmount",
  "vatAmount",
  "date",
  "ewtCode",
  "ewtPercent",
  "ewtAmount",
  "disburseAmount",
  "responsibilityCenterCode",
  "responsibilityCenterName",
];
export const PettyCashVoucherDefaultVisibleItemColumnIds: PettyCashVoucherItemColumnId[] = [
  "disbursementType",
  "particulars",
  "amount",
  "supplierName",
  "disburseAmount",
];
export const PettyCashVoucherItemColumnLabels: Record<PettyCashVoucherItemColumnId, string> = {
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
export const PettyCashVoucherItemColumnWidths: Record<PettyCashVoucherItemColumnId, number> = {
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
export const PettyCashVoucherProtectedItemColumnIds = new Set<PettyCashVoucherItemColumnId>([
  "disbursementType",
  "particulars",
  "amount",
  "supplierName",
  "disburseAmount",
]);
export const PettyCashVoucherDefaultAccountingColumnIds: PettyCashVoucherAccountingColumnId[] = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyCode",
  "partyName",
  "particulars",
];
export const PettyCashVoucherDefaultVisibleAccountingColumnIds: PettyCashVoucherAccountingColumnId[] = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "particulars",
];
export const PettyCashVoucherAccountingColumnLabels: Record<PettyCashVoucherAccountingColumnId, string> = {
  accountCode: "Account Code",
  accountTitle: "Account Title",
  debit: "Debit",
  credit: "Credit",
  partyCode: "Supplier Code",
  partyName: "Supplier Name",
  particulars: "Particulars",
};
export const PettyCashVoucherAccountingColumnWidths: Record<PettyCashVoucherAccountingColumnId, number> = {
  accountCode: 175,
  accountTitle: 240,
  debit: 150,
  credit: 150,
  partyCode: 190,
  partyName: 230,
  particulars: 260,
};
export const PettyCashVoucherProtectedAccountingColumnIds = new Set<PettyCashVoucherAccountingColumnId>([
  "accountTitle",
  "debit",
  "credit",
  "particulars",
]);

export function canEditPettyCashVoucher(status: PettyCashVoucherStatus) {
  return EditablePettyCashVoucherStatuses.includes(status);
}
