import type { ColumnOrderState, SortingState } from "@tanstack/react-table";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type {
  PettyCashVoucherFormMode,
  PettyCashVoucherAccountingColumnId,
  PettyCashVoucherConfirmationAction,
  PettyCashVoucherConfirmationDialogConfig,
  PettyCashVoucherFormStatus,
  PettyCashVoucherEntryColumnConfig,
  PettyCashVoucherItemColumnId,
  PettyCashVoucherListColumnConfig,
  PettyCashVoucherListColumnId,
  PettyCashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import { TransactionOverviewColumnWidths } from "@gr8books/frontend/shared/constants/module/TransactionOverviewConstants";
import { AtcTreatmentSelectionOptions } from "@gr8books/frontend/shared/data/tax/TaxData";

// Module routes
export const PettyCashVoucherLink = getModuleRoute("PCV");
export const PettyCashVoucherAddLink = `${PettyCashVoucherLink}/add`;
export const getPettyCashVoucherEditLink = (recordId: string) => `${PettyCashVoucherLink}/edit/${recordId}`;
export const getPettyCashVoucherViewLink = (recordId: string) => `${PettyCashVoucherLink}/view/${recordId}`;

// Persisted table preferences
export const PettyCashVoucherStorageKey = "cash-disbursements-petty-cash-voucher-records";
export const PettyCashVoucherPaginationStorageKey = "cash-disbursements-petty-cash-voucher-table";
export const PettyCashVoucherDetailTablePreferencesStorageKey = "gr8books:petty-cash-voucher:detail-table-preferences-v5";
export const PettyCashVoucherAccountingTablePreferencesStorageKey = "gr8books:petty-cash-voucher:accounting-table-preferences";

// Form modes and record statuses
export const PettyCashVoucherFormModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, PettyCashVoucherFormMode>;

// Record status values and filter options
export const PettyCashVoucherStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Open: "Open",
  Approved: "Approved",
} as const satisfies Record<string, PettyCashVoucherFormStatus>;

export const PettyCashVoucherFormPageCopy = {
  add: {
    title: "Add Petty Cash Voucher",
    description: "Enter voucher details and disbursement lines before submitting.",
  },
  edit: {
    title: "Edit Petty Cash Voucher",
    description: "Update voucher details, disbursement lines, and supporting files.",
  },
  view: {
    title: "View Petty Cash Voucher",
    description: "Review voucher details, disbursement lines, approval, and supporting files.",
  },
} as const;

export const PettyCashVoucherRecordStatuses = [
  PettyCashVoucherStatuses.Approved,
  PettyCashVoucherStatuses.ForApproval,
  PettyCashVoucherStatuses.Draft,
  PettyCashVoucherStatuses.Disapproved,
  PettyCashVoucherStatuses.Cancelled,
] as const satisfies readonly PettyCashVoucherStatus[];

export const EditablePettyCashVoucherStatuses: readonly PettyCashVoucherStatus[] = [PettyCashVoucherStatuses.Draft];
export const PettyCashVoucherAllStatusFilter = "all";
export const PettyCashVoucherStatusFilterOptions = [
  { label: "All statuses", value: PettyCashVoucherAllStatusFilter },
  { label: "Draft", value: PettyCashVoucherStatuses.Draft },
  { label: "For Approval", value: PettyCashVoucherStatuses.ForApproval },
  { label: "Approved", value: PettyCashVoucherStatuses.Approved },
  { label: "Disapproved", value: PettyCashVoucherStatuses.Disapproved },
  { label: "Cancelled", value: PettyCashVoucherStatuses.Cancelled },
] as const;

export const PettyCashVoucherStatusFilters = [PettyCashVoucherAllStatusFilter, ...PettyCashVoucherRecordStatuses] as const;

// Confirmation dialog copy
export const PettyCashVoucherConfirmationDialogCopy: Record<PettyCashVoucherConfirmationAction, PettyCashVoucherConfirmationDialogConfig> =
  {
    save: { title: "Save Petty Cash Voucher?", confirmLabel: "Save and Submit" },
    draft: { title: "Save Petty Cash Voucher as Draft?", confirmLabel: "Save as Draft" },
    saveRelease: { title: "Save and Release Cash?", confirmLabel: "Save and Release Cash" },
    approve: { title: "Approve Petty Cash Voucher?", confirmLabel: "Approve" },
    disapprove: { title: "Disapprove Petty Cash Voucher?", confirmLabel: "Disapprove" },
    returnDraft: { title: "Return Petty Cash Voucher to Draft?", confirmLabel: "Return to Draft" },
    uncancel: { title: "Uncancel Petty Cash Voucher?", confirmLabel: "Uncancel" },
    undoApproval: { title: "Undo Petty Cash Voucher Approval?", confirmLabel: "Undo Approval" },
    undoDisapproval: { title: "Undo Petty Cash Voucher Disapproval?", confirmLabel: "Undo Disapproval" },
    cancel: { title: "Cancel Petty Cash Voucher?", confirmLabel: "Cancel Transaction" },
    deleteDraft: { title: "Delete Petty Cash Voucher Draft?", confirmLabel: "Delete Draft" },
  };

export function canApprovePettyCashVoucher(status: PettyCashVoucherStatus) {
  return status === PettyCashVoucherStatuses.ForApproval;
}

export function canDisapprovePettyCashVoucher(status: PettyCashVoucherStatus) {
  return status === PettyCashVoucherStatuses.ForApproval;
}

export function canReturnToDraftPettyCashVoucher(status: PettyCashVoucherStatus, _hasApprovalSetup = true) {
  return (
    status === PettyCashVoucherStatuses.ForApproval ||
    status === PettyCashVoucherStatuses.Disapproved
  );
}

// Uncancel always returns to Draft for re-approval, with or without an approval rule.
export function canUncancelPettyCashVoucher(status: PettyCashVoucherStatus, _hasApprovalSetup = true) {
  return status === PettyCashVoucherStatuses.Cancelled;
}

// An approved document is final: it can only be cancelled.
export function canUndoApprovalPettyCashVoucher(_status: PettyCashVoucherStatus) {
  return false;
}

export function canUndoDisapprovalPettyCashVoucher(status: PettyCashVoucherStatus) {
  return status === PettyCashVoucherStatuses.Disapproved;
}

export function canCancelPettyCashVoucher(status: PettyCashVoucherStatus) {
  return (
    status === PettyCashVoucherStatuses.ForApproval ||
    status === PettyCashVoucherStatuses.Approved ||
    status === PettyCashVoucherStatuses.Disapproved
  );
}

export function canDeleteDraftPettyCashVoucher(status: PettyCashVoucherStatus) {
  return status === PettyCashVoucherStatuses.Draft;
}

// List page columns
export const PettyCashVoucherListColumns = [
  {
    id: "transactionNo",
    label: "PCV No.",
    width: TransactionOverviewColumnWidths.transactionNumber,
    defaultVisible: true,
    protected: false,
  },
  {
    id: "documentDate",
    label: "Document Date",
    width: TransactionOverviewColumnWidths.documentDate,
    defaultVisible: true,
    protected: false,
  },
  { id: "partyName", label: "Requestor Name", width: TransactionOverviewColumnWidths.partyName, defaultVisible: true, protected: false },
  { id: "currency", label: "Currency", width: TransactionOverviewColumnWidths.currency, defaultVisible: false, protected: false },
  {
    id: "exchangeRate",
    label: "Exchange Rate",
    width: TransactionOverviewColumnWidths.exchangeRate,
    defaultVisible: false,
    protected: false,
  },
  { id: "amount", label: "Total Amount", width: TransactionOverviewColumnWidths.amount, defaultVisible: true, protected: false },
  { id: "remarks", label: "Remarks", width: TransactionOverviewColumnWidths.remarks, defaultVisible: false, protected: false },
  { id: "createdBy", label: "Created By", width: TransactionOverviewColumnWidths.auditUser, defaultVisible: false, protected: false },
  { id: "createdAt", label: "Date Created", width: TransactionOverviewColumnWidths.auditDate, defaultVisible: false, protected: false },
  { id: "updatedBy", label: "Updated By", width: TransactionOverviewColumnWidths.auditUser, defaultVisible: false, protected: false },
  { id: "updatedAt", label: "Date Modified", width: TransactionOverviewColumnWidths.auditDate, defaultVisible: false, protected: false },
  { id: "status", label: "Status", width: TransactionOverviewColumnWidths.status, defaultVisible: true, protected: false },
  { id: "actions", label: "Actions", width: TransactionOverviewColumnWidths.actions, defaultVisible: true, protected: false },
] as const satisfies readonly PettyCashVoucherListColumnConfig[];

// Derived labels and visibility settings for the list page
export const PettyCashVoucherColumnLabels = Object.fromEntries(PettyCashVoucherListColumns.map(({ id, label }) => [id, label])) as Record<
  PettyCashVoucherListColumnId,
  string
>;
export const PettyCashVoucherDefaultVisibleColumnIds = PettyCashVoucherListColumns.filter(({ defaultVisible }) => defaultVisible).map(
  ({ id }) => id,
);
export const PettyCashVoucherDefaultColumnVisibility = Object.fromEntries(
  PettyCashVoucherListColumns.map(({ id, defaultVisible }) => [id, defaultVisible]),
) as Record<PettyCashVoucherListColumnId, boolean>;

// Petty cash detail entry table columns
export const PettyCashVoucherDetailColumns = [
  { id: "supplierName", label: "Supplier/Payee Name", width: 160, defaultVisible: true, protected: true },
  { id: "disbursementType", label: "Disbursement Type", width: 155, defaultVisible: true, protected: true },
  { id: "amount", label: "Amount", width: 110, defaultVisible: true, protected: true },
  { id: "grossAmount", label: "Gross Amount", width: 110, defaultVisible: true, protected: false },
  { id: "vatType", label: "VAT Type", width: 112, defaultVisible: true, protected: false },
  { id: "vatPercent", label: "VAT %", width: 70, defaultVisible: false, protected: false },
  { id: "vatAmount", label: "VAT Amount", width: 100, defaultVisible: true, protected: false },
  { id: "netAmount", label: "Net of Value Added Tax", width: 100, defaultVisible: true, protected: false },
  { id: "atcTreatment", label: "EWT Treatment", width: 100, defaultVisible: true, protected: false },
  { id: "atcCode", label: "EWT Code", width: 110, defaultVisible: true, protected: false },
  { id: "atcPercent", label: "EWT %", width: 70, defaultVisible: false, protected: false },
  { id: "atcAmount", label: "EWT Amount", width: 120, defaultVisible: true, protected: false },
  { id: "disburseAmount", label: "Net Disbursement", width: 135, defaultVisible: true, protected: true },
  { id: "responsibilityCenterName", label: "Responsibility Center", width: 190, defaultVisible: false, protected: false },
  { id: "particulars", label: "Particulars", width: 220, defaultVisible: true, protected: false },
  { id: "date", label: "Date", width: 100, defaultVisible: false, protected: false },
] as const satisfies readonly PettyCashVoucherEntryColumnConfig<PettyCashVoucherItemColumnId>[];

// Derived order, labels, widths, and visibility settings for detail entries
export const PettyCashVoucherDefaultItemColumnIds: PettyCashVoucherItemColumnId[] = PettyCashVoucherDetailColumns.map(({ id }) => id);
export const PettyCashVoucherDefaultVisibleItemColumnIds: PettyCashVoucherItemColumnId[] = PettyCashVoucherDetailColumns.filter(
  ({ defaultVisible }) => defaultVisible,
).map(({ id }) => id);
export const PettyCashVoucherItemColumnLabels = Object.fromEntries([
  ...PettyCashVoucherDetailColumns.map(({ id, label }) => [id, label]),
  ["type", "Disbursement Type"],
]) as Record<PettyCashVoucherItemColumnId, string>;
export const PettyCashVoucherItemColumnWidths = Object.fromEntries([
  ...PettyCashVoucherDetailColumns.map(({ id, width }) => [id, width]),
  ["type", 220],
]) as Record<PettyCashVoucherItemColumnId, number>;
export const PettyCashVoucherFrozenItemColumnIds = new Set<PettyCashVoucherItemColumnId>(["supplierName", "disbursementType"]);
export const PettyCashVoucherProtectedItemColumnIds = new Set<PettyCashVoucherItemColumnId>(
  PettyCashVoucherDetailColumns.filter(({ protected: isProtected }) => isProtected).map(({ id }) => id),
);
export const PettyCashVoucherEwtTreatmentOptions = AtcTreatmentSelectionOptions;

// Accounting entry table columns
export const PettyCashVoucherAccountingColumns = [
  { id: "accountCode", label: "Account Code", width: 160, defaultVisible: true, protected: false },
  { id: "accountTitle", label: "Account Title", width: 220, defaultVisible: true, protected: true },
  { id: "debit", label: "Debit", width: 105, defaultVisible: true, protected: true },
  { id: "credit", label: "Credit", width: 105, defaultVisible: true, protected: true },
  { id: "partyName", label: "Supplier/Payee Name", width: 220, defaultVisible: true, protected: false },
  { id: "particulars", label: "Particulars", width: 260, defaultVisible: true, protected: false },
] as const satisfies readonly PettyCashVoucherEntryColumnConfig<PettyCashVoucherAccountingColumnId>[];

// Derived order, labels, widths, and visibility settings for accounting entries
export const PettyCashVoucherDefaultAccountingColumnIds: PettyCashVoucherAccountingColumnId[] = PettyCashVoucherAccountingColumns.map(
  ({ id }) => id,
);
export const PettyCashVoucherDefaultVisibleAccountingColumnIds: PettyCashVoucherAccountingColumnId[] =
  PettyCashVoucherAccountingColumns.filter(({ defaultVisible }) => defaultVisible).map(({ id }) => id);
export const PettyCashVoucherAccountingColumnLabels = Object.fromEntries(
  PettyCashVoucherAccountingColumns.map(({ id, label }) => [id, label]),
) as Record<PettyCashVoucherAccountingColumnId, string>;
export const PettyCashVoucherAccountingColumnWidths = Object.fromEntries(
  PettyCashVoucherAccountingColumns.map(({ id, width }) => [id, width]),
) as Record<PettyCashVoucherAccountingColumnId, number>;
export const PettyCashVoucherProtectedAccountingColumnIds = new Set<PettyCashVoucherAccountingColumnId>(
  PettyCashVoucherAccountingColumns.filter(({ protected: isProtected }) => isProtected).map(({ id }) => id),
);

export const PettyCashVoucherTablePreferencesStorageKey = "gr8booksneo:petty-cash-voucher:table-preferences";
export const PettyCashVoucherTablePreferencesModuleKey = "cash-disbursements:petty-cash-voucher";
export const PettyCashVoucherDefaultColumnOrder: ColumnOrderState = PettyCashVoucherListColumns.map(({ id }) => id);
export const PettyCashVoucherDefaultSorting: SortingState = [];
