import type { AppDialogIconTone } from "@gr8books/frontend/shared/types/app/AppDialogTypes";
import type { ColumnDef, SortingState, VisibilityState } from "@tanstack/react-table";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { Fund } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import type { FundAccountingMethod, FundClassification, FundStatus } from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsTypes";

export const FundsHref = MODULE_ROUTE_MAP.FUND;

export const FundClassificationLabels: Record<FundClassification, string> = {
  PETTY_CASH: "Petty Cash",
  REVOLVING_FUND: "Revolving Fund",
};

export const FundAccountingMethodLabels: Record<FundAccountingMethod, string> = {
  IMPREST: "Imprest",
  FLUCTUATING: "Fluctuating",
};

export const FundAccountingMethodDescriptions: Record<FundAccountingMethod, string> = {
  IMPREST: "Fixed-allocation fund. Expenses are recognized when the fund is replenished.",
  FLUCTUATING: "Expenses are recognized when cash is released; the Fund Account changes with each release.",
};

export const FundAccountingMethodOptions = (Object.keys(FundAccountingMethodLabels) as FundAccountingMethod[]).map((value) => ({
  value,
  name: FundAccountingMethodLabels[value],
}));

export const FundAccountingMethodLockedHint = "Locked once the fund is established or opened.";
export const FundTypeLockedHint = "Fixed after saving: the fund code follows the fund type.";
export const FundCustodianLockedHint = "Locked once the fund is established or opened. Use Complete Turnover in Fund Details.";
export const FundCurrencyLockedHint = "Locked once the fund is established or opened.";

export const FundStatusLabels: Record<FundStatus, string> = {
  PENDING: "Awaiting Funding",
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

export const FundsTableColumns: ColumnDef<Fund>[] = [
  { accessorKey: "fundCode", header: "Fund Code", size: 150, meta: { label: "Fund Code" } },
  { accessorKey: "fundName", header: "Fund Name", size: 260, meta: { label: "Fund Name" } },
  { id: "accountCode", accessorFn: (fund) => fund.fundAccount.code, header: "Account Code", size: 150, meta: { label: "Account Code" } },
  { id: "accountTitle", accessorFn: (fund) => fund.fundAccount.title, header: "Account Title", size: 240, meta: { label: "Account Title" } },
  { id: "classification", accessorFn: (fund) => FundClassificationLabels[fund.classification], header: "Fund Type", size: 150, meta: { label: "Fund Type" } },
  { id: "custodian", accessorFn: (fund) => fund.custodian.name, header: "Custodian Name", size: 220, meta: { label: "Custodian Name" } },
  { id: "responsibilityCenter", accessorFn: (fund) => fund.responsibilityCenter.name, header: "Responsibility Center", size: 220, meta: { label: "Responsibility Center" } },
  { accessorKey: "currencyCode", header: "Currency", size: 110, meta: { label: "Currency" } },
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
    size: 216,
    minSize: 216,
    enableSorting: false,
    enableHiding: false,
    meta: { label: "Action", className: "text-center", preserveWidth: true },
  },
];

export const FundsDefaultColumnOrder = FundsTableColumns.map((column) =>
  "accessorKey" in column ? String(column.accessorKey) : column.id!,
);
export const FundsDefaultColumnVisibility: VisibilityState = {
  fundCode: false,
  responsibilityCenter: false,
  currencyCode: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const FundsDefaultSorting: SortingState = [{ id: "fundCode", desc: false }];
export const FundsTablePaginationStorageKey = "funds";

export const FundLifecycleTabs = [
  { id: "opening", label: "Fund Setup" },
  { id: "balance", label: "Balance" },
  { id: "history", label: "Transaction History" },
] as const;
export type FundLifecycleAction = "suspend" | "reactivate" | "initiateClosure" | "cancelClosure" | "close" | "turnover";
export const FundLifecycleActionTitles: Record<FundLifecycleAction, string> = {
  suspend: "Suspend Fund?",
  reactivate: "Reactivate Fund?",
  initiateClosure: "Initiate Closure?",
  cancelClosure: "Cancel Closure?",
  close: "Close Fund?",
  turnover: "Complete Custodian Turnover?",
};
export const FundStatusNotices: Partial<Record<FundStatus, string>> = {
  PENDING: "Not yet active. Use Give Funds, or record the Opening Position in Fund Setup.",
  SUSPENDED: "On hold. No new vouchers or cash releases until the fund is reactivated.",
  FOR_CLOSURE: "Closing. No new vouchers. Replenish, do a Closure count, return the cash, then Close Fund.",
  CLOSED: "Closed. History only.",
};
export const FundTurnoverNoSheetMessage =
  "No approved Turnover count sheet yet. Create one in PCF/RF Count Sheet with Purpose: Turnover and the incoming custodian, and get it approved first.";
export const FundMovementLabels: Record<string, string> = {
  FUNDING: "Funding received",
  SPEND: "Cash released",
  REPLENISHMENT: "Replenishment received",
  RETURN: "Fund return",
  ADJUSTMENT: "Count settlement",
};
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
export const FundLifecycleActionIconTones: Record<FundLifecycleAction, AppDialogIconTone> = {
  suspend: "deactivate",
  reactivate: "activate",
  initiateClosure: "warning",
  cancelClosure: "undo",
  close: "warning",
  turnover: "question",
};
export const FundOpeningActionIconTones: Record<string, AppDialogIconTone> = {
  submit: "question",
  recall: "undo",
  cancel: "cancel",
  approve: "approve",
  disapprove: "disapprove",
};
export const FundOpeningCheckLimitation =
  "This setup has no checks-on-hand component. A fund that holds checks at the cutoff needs a separately reviewed setup; do not count a check as cash.";
