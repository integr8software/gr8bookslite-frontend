import type { SortingState } from "@tanstack/react-table";
import { getModuleRoute } from "@/app/src/data/shared/modules/ModuleCatalogData";
import { TransactionOverviewColumnWidths } from "@/app/src/constants/shared/module/TransactionOverviewConstants";
import type {
  CashVoucherFormMode,
  CashVoucherCopySource,
  CashVoucherConfirmationAction,
  CashVoucherConfirmationDialogConfig,
  CashVoucherEntryColumnConfig,
  CashVoucherAccountingColumnId,
  CashVoucherListColumnConfig,
  CashVoucherStatus,
  CashVoucherListColumnId,
  CashVoucherDetailColumnId,
} from "@/app/src/types/modules/cash-disbursement/cash-voucher/CashVoucherTypes";

// Module routes
export const CashVoucherLink = getModuleRoute("CV");
export const CashVoucherAddLink = `${CashVoucherLink}/add`;
export const getCashVoucherEditLink = (recordId: string) => `${CashVoucherLink}/edit/${recordId}`;
export const getCashVoucherViewLink = (recordId: string) => `${CashVoucherLink}/view/${recordId}`;

// Persisted table preferences
export const CashVoucherPaginationStorageKey = "cash-disbursement-cash-voucher";
export const CashVoucherTablePreferencesStorageKey = "gr8booksneo:cash-voucher:table-preferences";
export const CashVoucherTablePreferencesModuleKey = "cash-disbursement:cash-voucher";

export const CashVoucherDetailTablePreferencesStorageKey = "gr8books:cash-voucher:detail-table-preferences";
export const CashVoucherAccountingTablePreferencesStorageKey = "gr8books:cash-voucher:accounting-table-preferences";
export const CashVoucherAccountingGridSessionStorageKey = "cash-disbursement-accounting-grid";

// Form modes and entry field
export const CashVoucherFormModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, CashVoucherFormMode>;

export const CashVoucherLineEntriesField = "lineEntries";

// Record statuses and filter options
export const CashVoucherStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Open: "Open",
  Posted: "Posted",
} as const satisfies Record<string, CashVoucherStatus>;

export const CashVoucherFormPageCopy = {
  add: {
    title: "Add Cash Voucher",
    description: "Enter voucher details and accounting entries before submitting.",
  },
  edit: {
    title: "Edit Cash Voucher",
    description: "Update voucher details, accounting entries, and supporting files.",
  },
  view: {
    title: "View Cash Voucher",
    description: "Review voucher details, accounting entries, approval, and supporting files.",
  },
} as const;

export const CashVoucherRecordStatuses = [
  CashVoucherStatuses.Posted,
  CashVoucherStatuses.ForApproval,
  CashVoucherStatuses.Draft,
  CashVoucherStatuses.Disapproved,
  CashVoucherStatuses.Cancelled,
] as const satisfies readonly CashVoucherStatus[];

export const EditableCashVoucherStatuses: readonly CashVoucherStatus[] = [CashVoucherStatuses.Draft];

export const CashVoucherAllStatusFilter = "all";
export const CashVoucherStatusFilterOptions = [
  { label: "All statuses", value: CashVoucherAllStatusFilter },
  { label: "Draft", value: CashVoucherStatuses.Draft },
  { label: "For Approval", value: CashVoucherStatuses.ForApproval },
  { label: "Posted", value: CashVoucherStatuses.Posted },
  { label: "Disapproved", value: CashVoucherStatuses.Disapproved },
  { label: "Cancelled", value: CashVoucherStatuses.Cancelled },
] as const;

export const CashVoucherStatusFilters = [CashVoucherAllStatusFilter, ...CashVoucherRecordStatuses] as const;

// Copy-from sources and page copy
export const CashVoucherCopySources: CashVoucherCopySource[] = [
  "Accounts Payable Voucher",
  "Advances to Suppliers",
  "Cash Advance",
  "Petty Cash Replenishment",
  "Revolving Fund Replenishment",
  "Purchase Order",
  "Purchase Journal",
  "Receiving Report",
];

export const CashVoucherNotFoundCopy = {
  actionLabel: "Return to Cash Vouchers",
  description: "The selected transaction is no longer available, or the voucher link is no longer valid.",
  title: "Cash Voucher Record Not Found",
} as const;

// Confirmation dialog copy
export const CashVoucherConfirmationDialogCopy = {
  save: { title: "Save Cash Voucher?", confirmLabel: "Save and Submit", cancelLabel: "Cancel", pendingLabel: "Saving...", iconTone: "save" },
  draft: { title: "Save Cash Voucher as Draft?", confirmLabel: "Save as Draft", cancelLabel: "Cancel", pendingLabel: "Saving...", iconTone: "save" },
  update: { title: "Update Cash Voucher?", confirmLabel: "Update", cancelLabel: "Cancel", pendingLabel: "Updating...", iconTone: "update" },
  approve: { title: "Approve Cash Voucher?", confirmLabel: "Approve", cancelLabel: "Cancel", pendingLabel: "Approving...", iconTone: "approve", tone: "success" },
  disapprove: { title: "Disapprove Cash Voucher?", confirmLabel: "Disapprove", cancelLabel: "Cancel", pendingLabel: "Disapproving...", iconTone: "disapprove", tone: "danger" },
  returnDraft: { title: "Return Cash Voucher to Draft?", confirmLabel: "Return to Draft", cancelLabel: "Keep Current Status", pendingLabel: "Returning to Draft...", iconTone: "undo", tone: "question" },
  undoApprove: { title: "Undo Cash Voucher Approval?", confirmLabel: "Undo Approval", cancelLabel: "Cancel", pendingLabel: "Undoing Approval...", iconTone: "undo", tone: "question" },
  undoApproval: { title: "Undo Cash Voucher Approval?", confirmLabel: "Undo Approval", cancelLabel: "Cancel", pendingLabel: "Undoing Approval...", iconTone: "undo", tone: "question" },
  undoDisapprove: { title: "Undo Cash Voucher Disapproval?", confirmLabel: "Undo Disapproval", cancelLabel: "Cancel", pendingLabel: "Undoing Disapproval...", iconTone: "undo", tone: "question" },
  undoDisapproval: { title: "Undo Cash Voucher Disapproval?", confirmLabel: "Undo Disapproval", cancelLabel: "Cancel", pendingLabel: "Undoing Disapproval...", iconTone: "undo", tone: "question" },
  undoCancel: { title: "Undo Cancelled Cash Voucher?", confirmLabel: "Undo Cancelled", cancelLabel: "Cancel", pendingLabel: "Undoing Cancellation...", iconTone: "undo", tone: "question" },
  cancel: { title: "Cancel Cash Voucher?", confirmLabel: "Cancel Transaction", cancelLabel: "Keep Transaction", pendingLabel: "Cancelling...", iconTone: "cancel", tone: "warning" },
  deleteDraft: { title: "Delete Cash Voucher Draft?", confirmLabel: "Delete Draft", cancelLabel: "Keep Draft", pendingLabel: "Deleting...", iconTone: "cancel", tone: "danger" },
} as const satisfies Record<CashVoucherConfirmationAction, CashVoucherConfirmationDialogConfig>;

// List page columns
export const CashVoucherListColumns = [
  { id: "voucherNo", label: "Voucher No.", width: TransactionOverviewColumnWidths.transactionNumber, defaultVisible: true, protected: false },
  { id: "documentDate", label: "Document Date", width: TransactionOverviewColumnWidths.documentDate, defaultVisible: true, protected: false },
  { id: "partyCode", label: "Party Code", width: TransactionOverviewColumnWidths.partyCode, defaultVisible: false, protected: false },
  { id: "partyName", label: "Party Name", width: TransactionOverviewColumnWidths.partyName, defaultVisible: true, protected: false },
  { id: "currency", label: "Currency", width: TransactionOverviewColumnWidths.currency, defaultVisible: false, protected: false },
  { id: "exchangeRate", label: "Exchange Rate", width: TransactionOverviewColumnWidths.exchangeRate, defaultVisible: false, protected: false },
  { id: "amount", label: "Amount", width: TransactionOverviewColumnWidths.amount, defaultVisible: true, protected: false },
  { id: "remarks", label: "Remarks", width: TransactionOverviewColumnWidths.remarks, defaultVisible: false, protected: false },
  { id: "createdBy", label: "Created By", width: TransactionOverviewColumnWidths.auditUser, defaultVisible: false, protected: false },
  { id: "createdAt", label: "Date Created", width: TransactionOverviewColumnWidths.auditDate, defaultVisible: false, protected: false },
  { id: "updatedBy", label: "Updated By", width: TransactionOverviewColumnWidths.auditUser, defaultVisible: false, protected: false },
  { id: "updatedAt", label: "Date Modified", width: TransactionOverviewColumnWidths.auditDate, defaultVisible: false, protected: false },
  { id: "status", label: "Status", width: TransactionOverviewColumnWidths.status, defaultVisible: true, protected: false },
  { id: "actions", label: "Actions", width: TransactionOverviewColumnWidths.actions, defaultVisible: true, protected: false },
] as const satisfies readonly CashVoucherListColumnConfig[];

// Derived labels and visibility settings for the list page
export const CashVoucherColumnLabels = Object.fromEntries(CashVoucherListColumns.map(({ id, label }) => [id, label])) as Record<
  CashVoucherListColumnId | "actions",
  string
>;
export const CashVoucherDefaultVisibleColumnIds = CashVoucherListColumns.filter(({ defaultVisible }) => defaultVisible).map(
  ({ id }) => id,
);
export const CashVoucherDefaultListColumnIds = CashVoucherListColumns.map(({ id }) => id);

export const CashVoucherDefaultColumnVisibility = Object.fromEntries(
  CashVoucherListColumns.map(({ id, defaultVisible }) => [id, defaultVisible]),
) as Record<CashVoucherListColumnId | "actions", boolean>;

export const CashVoucherDefaultSorting: SortingState = [{ id: "documentDate", desc: true }];

// Detail entry table columns
export const CashVoucherDetailColumns = [
  { id: "partyCode", label: "Party Code", width: 155, defaultVisible: true, protected: false },
  { id: "partyName", label: "Party Name", width: 220, defaultVisible: true, protected: false },
  { id: "disbursementCode", label: "Disbursement Code", width: 205, defaultVisible: true, protected: false },
  { id: "disbursementType", label: "Disbursement Type", width: 205, defaultVisible: true, protected: true },
  { id: "amount", label: "Gross Amount", width: 170, defaultVisible: true, protected: true },
  { id: "vatCode", label: "VAT Type", width: 220, defaultVisible: true, protected: false },
  { id: "vatPercent", label: "VAT %", width: 115, defaultVisible: false, protected: false },
  { id: "vatAmount", label: "VAT Amount", width: 155, defaultVisible: true, protected: false },
  { id: "netAmount", label: "Net of VAT", width: 155, defaultVisible: true, protected: false },
  { id: "ewtCode", label: "EWT Code", width: 175, defaultVisible: true, protected: false },
  { id: "ewtPercent", label: "EWT %", width: 115, defaultVisible: false, protected: false },
  { id: "ewtAmount", label: "EWT Amount", width: 155, defaultVisible: true, protected: false },
  { id: "disburseAmount", label: "Net Disbursement", width: 165, defaultVisible: true, protected: false },
  { id: "responsibilityCenterCode", label: "Responsibility Center Code", width: 240, defaultVisible: false, protected: false },
  { id: "responsibilityCenter", label: "Responsibility Center", width: 235, defaultVisible: false, protected: false },
  { id: "particulars", label: "Particulars", width: 260, defaultVisible: true, protected: false },
  { id: "refId", label: "Reference No", width: 170, defaultVisible: true, protected: false },
] as const satisfies readonly CashVoucherEntryColumnConfig<CashVoucherDetailColumnId>[];

// Derived order, labels, widths, and visibility settings for detail entries
export const CashVoucherDefaultDetailColumnIds: CashVoucherDetailColumnId[] = CashVoucherDetailColumns.map(({ id }) => id);
export const CashVoucherDefaultVisibleDetailColumnIds: CashVoucherDetailColumnId[] = CashVoucherDetailColumns.filter(
  ({ defaultVisible }) => defaultVisible,
).map(({ id }) => id);
export const CashVoucherDetailColumnLabels = Object.fromEntries(
  CashVoucherDetailColumns.map(({ id, label }) => [id, label]),
) as Record<CashVoucherDetailColumnId, string>;
export const CashVoucherDetailColumnWidths = Object.fromEntries(
  CashVoucherDetailColumns.map(({ id, width }) => [id, width]),
) as Record<CashVoucherDetailColumnId, number>;
export const CashVoucherProtectedDetailColumnIds = new Set<CashVoucherDetailColumnId>(
  CashVoucherDetailColumns.filter(({ protected: isProtected }) => isProtected).map(({ id }) => id),
);

// Accounting entry table columns
export const CashVoucherAccountingColumns = [
  { id: "partyCode", label: "Party Code", width: 155, defaultVisible: true, protected: false },
  { id: "partyName", label: "Party Name", width: 220, defaultVisible: true, protected: false },
  { id: "accountCode", label: "Account Code", width: 205, defaultVisible: true, protected: false },
  { id: "accountName", label: "Account Title", width: 220, defaultVisible: true, protected: true },
  { id: "debit", label: "Debit", width: 135, defaultVisible: true, protected: true },
  { id: "credit", label: "Credit", width: 135, defaultVisible: true, protected: true },
  { id: "vatType", label: "VAT Type", width: 220, defaultVisible: true, protected: false },
  { id: "ewtCode", label: "EWT Code", width: 175, defaultVisible: true, protected: false },
  { id: "responsibilityCenterCode", label: "Responsibility Center Code", width: 240, defaultVisible: false, protected: false },
  { id: "responsibilityCenter", label: "Responsibility Center", width: 235, defaultVisible: false, protected: false },
  { id: "particulars", label: "Particulars", width: 260, defaultVisible: true, protected: false },
  { id: "refId", label: "Reference No", width: 170, defaultVisible: true, protected: false },
] as const satisfies readonly CashVoucherEntryColumnConfig<CashVoucherAccountingColumnId>[];

// Derived order, labels, widths, and visibility settings for accounting entries
export const CashVoucherDefaultAccountingColumnIds: CashVoucherAccountingColumnId[] = CashVoucherAccountingColumns.map(({ id }) => id);
export const CashVoucherDefaultVisibleAccountingColumnIds: CashVoucherAccountingColumnId[] = CashVoucherAccountingColumns.filter(
  ({ defaultVisible }) => defaultVisible,
).map(({ id }) => id);
export const CashVoucherAccountingColumnLabels = Object.fromEntries(
  CashVoucherAccountingColumns.map(({ id, label }) => [id, label]),
) as Record<CashVoucherAccountingColumnId, string>;
export const CashVoucherAccountingColumnWidths = Object.fromEntries(
  CashVoucherAccountingColumns.map(({ id, width }) => [id, width]),
) as Record<CashVoucherAccountingColumnId, number>;
export const CashVoucherProtectedAccountingColumnIds = new Set<CashVoucherAccountingColumnId>(
  CashVoucherAccountingColumns.filter(({ protected: isProtected }) => isProtected).map(({ id }) => id),
);

export const CashVoucherAccountingPartyFallbackValuePrefix = "entry-party:";
