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
export const PettyCashReplenishmentConfirmationDialogTitles: Record<PettyCashReplenishmentConfirmationAction, string> = {
  save: "Save Petty Cash Replenishment?",
  draft: "Save Petty Cash Replenishment as Draft?",
  approve: "Approve Petty Cash Replenishment?",
  disapprove: "Disapprove Petty Cash Replenishment?",
  cancel: "Cancel Petty Cash Replenishment?",
};
export const PettyCashReplenishmentConfirmationDialogConfirmLabels: Record<PettyCashReplenishmentConfirmationAction, string> = {
  save: "Save and Submit",
  draft: "Save as Draft",
  approve: "Approve",
  disapprove: "Disapprove",
  cancel: "Cancel",
};
export const PettyCashReplenishmentColumnLabels = {
  transactionNo: "Replenishment No.",
  documentDate: "Document Date",
  partyCode: "Party Code",
  partyName: "Party Name",
  accountCode: "Default Account Code",
  accountTitle: "Default Account Title",
  currency: "Currency",
  exchangeRate: "Exchange Rate",
  amount: "Total Amount",
  disburseAmount: "Total Disbursed",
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
  disburseAmount: TransactionOverviewColumnWidths.amount,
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
  "disburseAmount",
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
  Posted: "Posted",
} as const satisfies Record<string, PettyCashReplenishmentFormStatus>;
export const PettyCashReplenishmentRecordStatuses = [
  PettyCashReplenishmentStatuses.Posted,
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
  { label: "Posted", value: PettyCashReplenishmentStatuses.Posted },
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
  { id: "vouchers", label: "Petty Cash Voucher Entries" },
  { id: "accounting", label: "Accounting Entries" },
];
export const PettyCashReplenishmentAccountingEntryView: PettyCashReplenishmentEntryTab = "accounting";
export const PettyCashReplenishmentVoucherEntryView: PettyCashReplenishmentEntryTab = "vouchers";
export const PettyCashReplenishmentEntryColumnOrder: PettyCashReplenishmentEntryColumnId[] = [
  "pettyCashNo",
  "pettyCashDate",
  "disbursementType",
  "particulars",
  "amount",
  "supplierCode",
  "supplierName",
  "vatType",
  "vatPercent",
  "netAmount",
  "vatAmount",
  "ewtCode",
  "ewtPercent",
  "ewtAmount",
  "disburseAmount",
  "responsibilityCenterCode",
  "responsibilityCenterName",
];
export const PettyCashReplenishmentDefaultVisibleEntryColumnIds: PettyCashReplenishmentEntryColumnId[] = [
  "pettyCashNo",
  "pettyCashDate",
  "disbursementType",
  "particulars",
  "amount",
  "supplierName",
  "disburseAmount",
];
export const PettyCashReplenishmentEntryColumnLabels: Record<PettyCashReplenishmentEntryColumnId, string> = {
  pettyCashNo: "Petty Cash Voucher No",
  pettyCashDate: "Date",
  disbursementType: "Disbursement Type",
  particulars: "Particulars",
  amount: "Gross Amount",
  supplierCode: "Employee Code",
  supplierName: "Employee Name",
  vatType: "VAT Type",
  vatPercent: "VAT %",
  netAmount: "Net of VAT",
  vatAmount: "VAT Amount",
  ewtCode: "ATC",
  ewtPercent: "ATC %",
  ewtAmount: "EWT",
  disburseAmount: "Total Disbursed",
  responsibilityCenterCode: "Responsibility Center Code",
  responsibilityCenterName: "Responsibility Center",
};
export const PettyCashReplenishmentEntryColumnWidths: Record<PettyCashReplenishmentEntryColumnId, number> = {
  pettyCashNo: 200,
  pettyCashDate: 150,
  disbursementType: 220,
  particulars: 240,
  amount: 170,
  supplierCode: 170,
  supplierName: 230,
  vatType: 170,
  vatPercent: 120,
  netAmount: 160,
  vatAmount: 160,
  ewtCode: 170,
  ewtPercent: 120,
  ewtAmount: 160,
  disburseAmount: 170,
  responsibilityCenterCode: 220,
  responsibilityCenterName: 230,
};
export const PettyCashReplenishmentProtectedEntryColumnIds = new Set<PettyCashReplenishmentEntryColumnId>([
  "pettyCashNo",
  "disbursementType",
  "particulars",
  "amount",
  "supplierName",
  "disburseAmount",
]);
export const PettyCashReplenishmentAccountingColumnOrder: PettyCashReplenishmentAccountingColumnId[] = [
  "pettyCashNo",
  "date",
  "employeeCode",
  "employeeName",
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "particulars",
];
export const PettyCashReplenishmentDefaultVisibleAccountingColumnIds: PettyCashReplenishmentAccountingColumnId[] = [
  "pettyCashNo",
  "date",
  "employeeName",
  "accountTitle",
  "debit",
  "credit",
  "particulars",
];
export const PettyCashReplenishmentAccountingColumnLabels: Record<PettyCashReplenishmentAccountingColumnId, string> = {
  pettyCashNo: "Petty Cash Voucher No",
  date: "Date",
  employeeCode: "Employee Code",
  employeeName: "Employee Name",
  accountCode: "Account Code",
  accountTitle: "Account Title",
  debit: "Debit",
  credit: "Credit",
  particulars: "Particulars",
};
export const PettyCashReplenishmentAccountingColumnWidths: Record<PettyCashReplenishmentAccountingColumnId, number> = {
  pettyCashNo: 200,
  date: 150,
  employeeCode: 170,
  employeeName: 230,
  accountCode: 175,
  accountTitle: 240,
  debit: 150,
  credit: 150,
  particulars: 260,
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
