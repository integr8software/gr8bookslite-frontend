import type { ColumnOrderState, SortingState } from "@tanstack/react-table";
import { TransactionOverviewColumnWidths } from "@gr8books/frontend/shared/constants/module/TransactionOverviewConstants";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type {
  AdvancesToSuppliersActionMode,
  AdvancesToSuppliersConfirmationAction,
  AdvancesToSuppliersFormStatus,
  AdvancesToSuppliersPaymentType,
  AdvancesToSuppliersStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export const AdvancesToSuppliersLink = getModuleRoute("ATS");
export const AdvancesToSuppliersAddLink = `${AdvancesToSuppliersLink}/add`;
export const getAdvancesToSuppliersEditLink = (recordId: string) => `${AdvancesToSuppliersLink}/edit/${recordId}`;
export const getAdvancesToSuppliersViewLink = (recordId: string) => `${AdvancesToSuppliersLink}/view/${recordId}`;

export const AdvancesToSuppliersActionModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, AdvancesToSuppliersActionMode>;
export const AdvancesToSuppliersStorageKey = "cash-disbursements-advances-to-suppliers-records";
export const AdvancesToSuppliersPaginationStorageKey = "cash-disbursements-advances-to-suppliers-table";

export const AdvancesToSuppliersColumnLabels = {
  transactionNo: "Advances To Suppliers No.",
  documentDate: "Document Date",
  partyName: "Party Name",
  accountCode: "Default Account Code",
  accountTitle: "Disbursement Type",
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

export const AdvancesToSuppliersOverviewColumnWidths: Record<keyof typeof AdvancesToSuppliersColumnLabels, number> = {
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
export const AdvancesToSuppliersDefaultVisibleColumnIds = [
  "transactionNo",
  "documentDate",
  "partyName",
  "amount",
  "status",
  "actions",
] as const;

export const AdvancesToSuppliersDefaultColumnVisibility = Object.fromEntries(
  Object.keys(AdvancesToSuppliersColumnLabels).map((columnId) => [
    columnId,
    AdvancesToSuppliersDefaultVisibleColumnIds.includes(columnId as (typeof AdvancesToSuppliersDefaultVisibleColumnIds)[number]),
  ]),
);

export const AdvancesToSuppliersStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Open: "Open",
  Posted: "Posted",
} as const satisfies Record<string, AdvancesToSuppliersFormStatus>;

export const AdvancesToSuppliersRecordStatuses = [
  AdvancesToSuppliersStatuses.Posted,
  AdvancesToSuppliersStatuses.ForApproval,
  AdvancesToSuppliersStatuses.Draft,
  AdvancesToSuppliersStatuses.Disapproved,
  AdvancesToSuppliersStatuses.Cancelled,
] as const satisfies readonly AdvancesToSuppliersStatus[];

export const EditableAdvancesToSuppliersStatuses: readonly AdvancesToSuppliersStatus[] = [AdvancesToSuppliersStatuses.Draft];

export const AdvancesToSuppliersAllStatusFilter = "all";

export const AdvancesToSuppliersStatusFilterOptions = [
  { label: "All statuses", value: AdvancesToSuppliersAllStatusFilter },
  { label: "Draft", value: AdvancesToSuppliersStatuses.Draft },
  { label: "For Approval", value: AdvancesToSuppliersStatuses.ForApproval },
  { label: "Posted", value: AdvancesToSuppliersStatuses.Posted },
  { label: "Disapproved", value: AdvancesToSuppliersStatuses.Disapproved },
  { label: "Cancelled", value: AdvancesToSuppliersStatuses.Cancelled },
] as const;

export const AdvancesToSuppliersStatusFilters = [AdvancesToSuppliersAllStatusFilter, ...AdvancesToSuppliersRecordStatuses] as const;

export const AdvancesToSuppliersPaymentTypeOptions = [
  "Percentage",
  "Fixed Amount",
] as const satisfies readonly AdvancesToSuppliersPaymentType[];

export const AdvancesToSuppliersPaymentTypeDropdownOptions: AppAdvancedDropdownOption[] = [
  { label: "Percentage", name: "Percentage", value: "Percentage" },
  { label: "Fixed Amount", name: "Fixed Amount", value: "Fixed Amount" },
];

export const AdvancesToSuppliersConfirmationDialogTitles: Record<AdvancesToSuppliersConfirmationAction, string> = {
  save: "Save Advances to Suppliers?",
  draft: "Save Advances to Suppliers as Draft?",
  approve: "Approve Advances to Suppliers?",
  disapprove: "Disapprove Advances to Suppliers?",
  cancel: "Cancel Advances to Suppliers?",
  returnDraft: "Return Advances to Suppliers to Draft?",
  undoDisapproval: "Undo Advances to Suppliers Disapproval?",
  deleteDraft: "Delete Advances to Suppliers Draft?",
};

export const AdvancesToSuppliersConfirmationDialogConfirmLabels: Record<AdvancesToSuppliersConfirmationAction, string> = {
  save: "Save and Submit",
  draft: "Save as Draft",
  approve: "Approve",
  disapprove: "Disapprove",
  cancel: "Cancel",
  returnDraft: "Return to Draft",
  undoDisapproval: "Undo Disapproval",
  deleteDraft: "Delete Draft",
};

export function canEditAdvancesToSuppliers(status: AdvancesToSuppliersStatus) {
  return EditableAdvancesToSuppliersStatuses.includes(status);
}

export function canApproveAdvancesToSuppliers(status: AdvancesToSuppliersStatus) {
  return status === AdvancesToSuppliersStatuses.ForApproval;
}

export function canDisapproveAdvancesToSuppliers(status: AdvancesToSuppliersStatus) {
  return status === AdvancesToSuppliersStatuses.ForApproval;
}

export function canReturnToDraftAdvancesToSuppliers(status: AdvancesToSuppliersStatus) {
  return status === AdvancesToSuppliersStatuses.ForApproval || status === AdvancesToSuppliersStatuses.Disapproved;
}

export function canUndoDisapprovalAdvancesToSuppliers(status: AdvancesToSuppliersStatus) {
  return status === AdvancesToSuppliersStatuses.Disapproved;
}

export function canCancelAdvancesToSuppliers(status: AdvancesToSuppliersStatus) {
  return (
    status === AdvancesToSuppliersStatuses.ForApproval ||
    status === AdvancesToSuppliersStatuses.Posted ||
    status === AdvancesToSuppliersStatuses.Disapproved
  );
}

export function canDeleteDraftAdvancesToSuppliers(status: AdvancesToSuppliersStatus) {
  return status === AdvancesToSuppliersStatuses.Draft;
}

export function getAdvancesToSuppliersStatusDialogCopy(
  actionOrStatus: AdvancesToSuppliersStatus | "approve" | "disapprove" | "returnDraft" | "undoDisapproval" | "cancel" | "deleteDraft",
  recordLabel: string,
  currentStatus?: AdvancesToSuppliersStatus,
) {
  if (actionOrStatus === "deleteDraft") {
    return {
      confirmLabel: "Delete Draft",
      cancelLabel: "Keep Draft",
      description: "This saved draft will be deleted and removed from the active draft list.",
      tone: "danger" as const,
      title: "Delete Advances to Suppliers Draft?",
    };
  }

  if (
    actionOrStatus === "returnDraft" ||
    (actionOrStatus === AdvancesToSuppliersStatuses.Draft && currentStatus !== AdvancesToSuppliersStatuses.Draft)
  ) {
    const cancelLabel = currentStatus ? `Keep ${currentStatus}` : "Keep Current Status";
    return {
      confirmLabel: "Return to Draft",
      cancelLabel,
      description: "This transaction will be withdrawn from approval so you can edit and submit it again.",
      tone: "question" as const,
      title: "Return Advances to Suppliers to Draft?",
    };
  }

  if (
    actionOrStatus === "undoDisapproval" ||
    (actionOrStatus === AdvancesToSuppliersStatuses.ForApproval && currentStatus === AdvancesToSuppliersStatuses.Disapproved)
  ) {
    return {
      confirmLabel: "Undo Disapproval",
      cancelLabel: "Cancel",
      description: `This will undo the disapproval of ${recordLabel} and return it to For Approval for another review.`,
      tone: "question" as const,
      title: "Undo Advances to Suppliers Disapproval?",
    };
  }

  if (actionOrStatus === "approve" || actionOrStatus === AdvancesToSuppliersStatuses.Posted) {
    return {
      confirmLabel: "Approve",
      cancelLabel: "Cancel",
      description: `This will approve ${recordLabel}.`,
      tone: "success" as const,
      title: "Approve Advances to Suppliers?",
    };
  }

  if (actionOrStatus === "disapprove" || actionOrStatus === AdvancesToSuppliersStatuses.Disapproved) {
    return {
      confirmLabel: "Disapprove",
      cancelLabel: "Cancel",
      description: `This will mark ${recordLabel} as Disapproved.`,
      tone: "danger" as const,
      title: "Disapprove Advances to Suppliers?",
    };
  }

  return {
    confirmLabel: "Cancel Transaction",
    cancelLabel: "Keep Transaction",
    description: "This transaction will be marked Cancelled and removed from active processing.",
    tone: "warning" as const,
    title: "Cancel Advances to Suppliers?",
  };
}

export const AdvancesToSuppliersTablePreferencesStorageKey = "gr8booksneo:advances-to-suppliers:table-preferences";
export const AdvancesToSuppliersTablePreferencesModuleKey = "cash-disbursements:advances-to-suppliers";
export const AdvancesToSuppliersDefaultColumnOrder: ColumnOrderState = Object.keys(AdvancesToSuppliersColumnLabels);
export const AdvancesToSuppliersDefaultSorting: SortingState = [];

export const AdvancesToSuppliersModuleCode = "ATS";
