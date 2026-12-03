import type { ColumnDef, SortingState, VisibilityState } from "@tanstack/react-table";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { Fund } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import type { FundAccountingMethod, FundClassification, FundStatus } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";

export const FundMaintenanceHref = MODULE_ROUTE_MAP.FUND;

export const FundClassificationLabels: Record<FundClassification, string> = {
  PETTY_CASH: "Petty Cash",
  REVOLVING_FUND: "Revolving Fund",
};

export const FundAccountingMethodLabels: Record<FundAccountingMethod, string> = {
  IMPREST: "Imprest",
  FLUCTUATING: "Fluctuating",
};

/** Decision 2026-12-01: how the fund's expenses reach the ledger. */
export const FundAccountingMethodDescriptions: Record<FundAccountingMethod, string> = {
  IMPREST: "Fixed-allocation fund. Expenses are recognized when the fund is replenished.",
  FLUCTUATING: "Expenses are recognized when cash is released; the Fund Account changes with each release.",
};

export const FundAccountingMethodOptions = (Object.keys(FundAccountingMethodLabels) as FundAccountingMethod[]).map((value) => ({
  value,
  name: FundAccountingMethodLabels[value],
}));

export const FundAccountingMethodLockedHint = "Locked once the fund is established or opened.";

export const FundStatusLabels: Record<FundStatus, string> = {
  PENDING: "Pending",
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
  FOR_CLOSURE: "For Closure",
  CLOSED: "Closed",
};

export const FundClassificationOptions = (Object.keys(FundClassificationLabels) as FundClassification[]).map((value) => ({
  value,
  name: FundClassificationLabels[value],
}));

export const FundStatusFilterOptions = [
  { label: "All", value: "" },
  ...(Object.keys(FundStatusLabels) as FundStatus[]).map((value) => ({ label: FundStatusLabels[value], value })),
];

export const FundClassificationFilterOptions = [{ label: "All", value: "" }, ...FundClassificationOptions.map((option) => ({ label: option.name, value: option.value }))];

export const FundMaintenanceTableColumns: ColumnDef<Fund>[] = [
  { accessorKey: "fundCode", header: "Fund Code", size: 150, meta: { label: "Fund Code" } },
  { accessorKey: "fundName", header: "Fund Name", size: 260, meta: { label: "Fund Name" } },
  { id: "classification", accessorFn: (fund) => FundClassificationLabels[fund.classification], header: "Fund Type", size: 150, meta: { label: "Fund Type" } },
  { id: "custodian", accessorFn: (fund) => fund.custodian.name, header: "Custodian Name", size: 220, meta: { label: "Custodian Name" } },
  { id: "responsibilityCenter", accessorFn: (fund) => fund.responsibilityCenter.name, header: "Responsibility Center", size: 220, meta: { label: "Responsibility Center" } },
  { id: "fundAccount", accessorFn: (fund) => `${fund.fundAccount.code} ${fund.fundAccount.title}`, header: "Fund Account", size: 240, meta: { label: "Fund Account" } },
  { accessorKey: "currencyCode", header: "Currency", size: 110, meta: { label: "Currency" } },
  // Balances are derived on the server per fund, so they cannot be sorted.
  { accessorKey: "authorizedAmount", header: "Authorized Fund Amount", size: 190, enableSorting: false, meta: { label: "Authorized Fund Amount", className: "text-right" } },
  { accessorKey: "availableAmount", header: "Available Fund Balance", size: 190, enableSorting: false, meta: { label: "Available Fund Balance", className: "text-right" } },
  { accessorKey: "status", header: "Status", size: 150, meta: { label: "Status", className: "text-center" } },
  { accessorKey: "createdBy", header: "Created By", size: 160, meta: { label: "Created By" } },
  { accessorKey: "createdAt", header: "Date Created", size: 220, meta: { label: "Date Created" } },
  { accessorKey: "updatedBy", header: "Updated By", size: 160, meta: { label: "Updated By" } },
  { accessorKey: "updatedAt", header: "Date Modified", size: 220, meta: { label: "Date Modified" } },
  {
    id: "actions",
    header: "Action",
    size: 168,
    minSize: 168,
    enableSorting: false,
    enableHiding: false,
    meta: { label: "Action", className: "text-center", preserveWidth: true },
  },
];

export const FundMaintenanceDefaultColumnOrder = FundMaintenanceTableColumns.map((column) =>
  "accessorKey" in column ? String(column.accessorKey) : column.id!,
);
export const FundMaintenanceDefaultColumnVisibility: VisibilityState = {
  fundAccount: false,
  currencyCode: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const FundMaintenanceDefaultSorting: SortingState = [{ id: "fundCode", desc: false }];
export const FundMaintenanceTablePaginationStorageKey = "fund-maintenance";

/** Fund view tabs and lifecycle copy (decision 2026-11-28, round 2). */
export const FundLifecycleTabs = [
  { id: "opening", label: "Fund Setup" },
  { id: "balance", label: "Balance" },
  { id: "history", label: "Transaction History" },
  { id: "custodians", label: "Custodian History" },
  { id: "counts", label: "Count Sheets" },
] as const;
export type FundLifecycleAction = "initiateClosure" | "cancelClosure" | "close" | "turnover" | "reassign";
export const FundLifecycleActionTitles: Record<FundLifecycleAction, string> = {
  initiateClosure: "Initiate Closure?",
  cancelClosure: "Cancel Closure?",
  close: "Close Fund?",
  turnover: "Complete Custodian Turnover?",
  reassign: "Reassign Responsibility Center?",
};
export const FundMovementLabels: Record<string, string> = {
  FUNDING: "Funding received",
  SPEND: "Cash released",
  REPLENISHMENT: "Replenishment received",
  RETURN: "Fund return",
  ADJUSTMENT: "Count settlement",
};
export const FundCountPurposeLabels: Record<string, string> = { REGULAR: "Regular", SURPRISE: "Surprise", TURNOVER: "Turnover", CLOSURE: "Closure" };

/** Existing Fund opening copy (decision 2026-12-01). */
export const FundOpeningStatusLabels: Record<string, string> = {
  DRAFT: "Draft",
  FOR_APPROVAL: "For Approval",
  APPROVED: "Approved",
  DISAPPROVED: "Disapproved",
  CANCELLED: "Cancelled",
};
export const FundOpeningSourceLabels: Record<string, string> = { APP_VOUCHER: "App voucher", EXTERNAL: "Historical voucher" };
export const FundOpeningActionTitles: Record<string, string> = {
  submit: "Submit Fund Opening?",
  recall: "Recall Fund Opening?",
  cancel: "Cancel Fund Opening?",
  approve: "Approve Fund Opening?",
  disapprove: "Disapprove Fund Opening?",
};
export const FundOpeningCheckLimitation =
  "This setup has no checks-on-hand component. A fund that holds checks at the cutoff needs a separately reviewed setup; do not count a check as cash.";
