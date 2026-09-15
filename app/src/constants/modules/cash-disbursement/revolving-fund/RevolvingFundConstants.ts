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
export const RevolvingFundDetailTablePreferencesStorageKey = "gr8books:revolving-fund:detail-table-preferences-v2";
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
  amount: "Total Amount",
  remarks: "Remarks",
  createdBy: "Created By",
  createdAt: "Date Created",
  updatedBy: "Updated By",
  updatedAt: "Date Modified",
  status: "Status",
  actions: "Actions",
} as const;
export const RevolvingFundDefaultVisibleColumnIds = [
  "transactionNo",
  "documentDate",
  "partyName",
  "remarks",
  "amount",
  "status",
  "actions",
] as const;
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
  Posted: "Posted",
} as const satisfies Record<string, RevolvingFundFormStatus>;
export const RevolvingFundConfirmationDialogTitles: Record<RevolvingFundConfirmationAction, string> = {
  save: "Save Revolving Fund?",
  draft: "Save Revolving Fund as Draft?",
  approve: "Approve Revolving Fund?",
  disapprove: "Disapprove Revolving Fund?",
  cancel: "Cancel Revolving Fund?",
};
export const RevolvingFundConfirmationDialogConfirmLabels: Record<RevolvingFundConfirmationAction, string> = {
  save: "Save and Submit",
  draft: "Save as Draft",
  approve: "Approve",
  disapprove: "Disapprove",
  cancel: "Cancel",
};
export const RevolvingFundRecordStatuses = [
  RevolvingFundStatuses.Posted,
  RevolvingFundStatuses.ForApproval,
  RevolvingFundStatuses.Draft,
  RevolvingFundStatuses.Disapproved,
  RevolvingFundStatuses.Cancelled,
] as const satisfies readonly RevolvingFundStatus[];

export const EditableRevolvingFundStatuses: readonly RevolvingFundStatus[] = [
  RevolvingFundStatuses.Draft,
  RevolvingFundStatuses.Disapproved,
];

export const RevolvingFundAllStatusFilter = "all";

export const RevolvingFundStatusFilterOptions = [
  { label: "All statuses", value: RevolvingFundAllStatusFilter },
  { label: "Draft", value: RevolvingFundStatuses.Draft },
  { label: "For Approval", value: RevolvingFundStatuses.ForApproval },
  { label: "Posted", value: RevolvingFundStatuses.Posted },
  { label: "Disapproved", value: RevolvingFundStatuses.Disapproved },
  { label: "Cancelled", value: RevolvingFundStatuses.Cancelled },
] as const;
export const RevolvingFundStatusFilters = [RevolvingFundAllStatusFilter, ...RevolvingFundRecordStatuses] as const;
export const RevolvingFundActionTabs: { id: RevolvingFundActionTab; label: string }[] = [
  { id: "details", label: "Fund Details" },
  { id: "attachments", label: "File Attachments" },
];
export const RevolvingFundEntryTabs: { id: RevolvingFundEntryTab; label: string }[] = [
  { id: "items", label: "Fund Details" },
  { id: "accounting", label: "Accounting Entries" },
];
export const RevolvingFundAccountingEntryTab: RevolvingFundEntryTab = "accounting";
export const RevolvingFundDefaultItemColumnIds: RevolvingFundItemColumnId[] = [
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
export const RevolvingFundDefaultVisibleItemColumnIds: RevolvingFundItemColumnId[] = [
  "disbursementType",
  "particulars",
  "amount",
  "supplierName",
  "disburseAmount",
];
export const RevolvingFundItemColumnLabels: Record<RevolvingFundItemColumnId, string> = {
  disbursementType: "Disbursement Type",
  particulars: "Particulars",
  amount: "Gross Amount",
  supplierCode: "Supplier Code",
  supplierName: "Supplier Name",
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
  "particulars",
  "amount",
  "supplierName",
  "disburseAmount",
]);
export const RevolvingFundDefaultAccountingColumnIds: RevolvingFundAccountingColumnId[] = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyCode",
  "partyName",
  "particulars",
];
export const RevolvingFundDefaultVisibleAccountingColumnIds: RevolvingFundAccountingColumnId[] = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "particulars",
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
