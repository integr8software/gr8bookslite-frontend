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
export const RevolvingFundReplenishmentDetailTablePreferencesStorageKey = "gr8books:revolving-fund-replenishment:detail-table-preferences-v2";
export const RevolvingFundReplenishmentAccountingTablePreferencesStorageKey = "gr8books:revolving-fund-replenishment:accounting-table-preferences";
export const RevolvingFundReplenishmentConfirmationDialogTitles: Record<RevolvingFundReplenishmentConfirmationAction, string> = {
  save: "Save Revolving Fund Replenishment?",
  draft: "Save Revolving Fund Replenishment as Draft?",
  approve: "Approve Revolving Fund Replenishment?",
  disapprove: "Disapprove Revolving Fund Replenishment?",
  cancel: "Cancel Revolving Fund Replenishment?",
};
export const RevolvingFundReplenishmentConfirmationDialogConfirmLabels: Record<RevolvingFundReplenishmentConfirmationAction, string> = {
  save: "Save and Submit",
  draft: "Save as Draft",
  approve: "Approve",
  disapprove: "Disapprove",
  cancel: "Cancel",
};
export const RevolvingFundReplenishmentColumnLabels = {
  transactionNo: "Fund Replenishment No.",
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
  disburseAmount: TransactionOverviewColumnWidths.amount,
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
  "disburseAmount",
  "status",
  "actions",
] as const;
export const RevolvingFundReplenishmentDefaultColumnVisibility = Object.fromEntries(
  Object.keys(RevolvingFundReplenishmentColumnLabels).map((columnId) => [
    columnId,
    RevolvingFundReplenishmentDefaultVisibleColumnIds.includes(
      columnId as (typeof RevolvingFundReplenishmentDefaultVisibleColumnIds)[number],
    ),
  ]),
);
export const RevolvingFundReplenishmentStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Open: "Open",
  Posted: "Posted",
} as const satisfies Record<string, RevolvingFundReplenishmentFormStatus>;
export const RevolvingFundReplenishmentRecordStatuses = [
  RevolvingFundReplenishmentStatuses.Posted,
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
  { label: "Posted", value: RevolvingFundReplenishmentStatuses.Posted },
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
  { id: "accounting", label: "Revolving Fund Replenishment Report" },
  { id: "summary", label: "Revolving Fund Voucher Summary" },
];
export const RevolvingFundReplenishmentAccountingEntryView: RevolvingFundReplenishmentEntryTab = "accounting";
export const RevolvingFundReplenishmentSummaryEntryView: RevolvingFundReplenishmentEntryTab = "summary";
export const RevolvingFundReplenishmentVoucherEntryView: RevolvingFundReplenishmentEntryTab = "summary";

export const RevolvingFundReplenishmentEntryColumnOrder: RevolvingFundReplenishmentEntryColumnId[] = [
  "revolvingFundNo",
  "revolvingFundDate",
  "employeeCode",
  "employee",
  "amount",
  "responsibilityCenterCode",
  "responsibilityCenter",
];
export const RevolvingFundReplenishmentDefaultVisibleEntryColumnIds: RevolvingFundReplenishmentEntryColumnId[] = [
  "revolvingFundNo",
  "revolvingFundDate",
  "employeeCode",
  "employee",
  "amount",
  "responsibilityCenterCode",
  "responsibilityCenter",
];
export const RevolvingFundReplenishmentEntryColumnLabels: Record<RevolvingFundReplenishmentEntryColumnId, string> = {
  revolvingFundNo: "RF No.",
  revolvingFundDate: "Date",
  employeeCode: "Employee Code",
  employee: "Employee Name",
  amount: "Amount",
  responsibilityCenterCode: "Responsibility Center Code",
  responsibilityCenter: "Responsibility Center",
};
export const RevolvingFundReplenishmentEntryColumnWidths: Record<RevolvingFundReplenishmentEntryColumnId, number> = {
  revolvingFundNo: 180,
  revolvingFundDate: 140,
  employeeCode: 150,
  employee: 240,
  amount: 160,
  responsibilityCenterCode: 180,
  responsibilityCenter: 200,
};
export const RevolvingFundReplenishmentProtectedEntryColumnIds = new Set<RevolvingFundReplenishmentEntryColumnId>([
  "revolvingFundNo",
  "employee",
  "amount",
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

export const RevolvingFundReplenishmentAccountingColumnLabels: Record<RevolvingFundReplenishmentAccountingColumnId, string> = {
  revolvingFundNo: "RF No.",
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
  "accountTitle",
  "debit",
  "credit",
]);

export function canEditRevolvingFundReplenishment(status: RevolvingFundReplenishmentStatus) {
  return EditableRevolvingFundReplenishmentStatuses.includes(status);
}
