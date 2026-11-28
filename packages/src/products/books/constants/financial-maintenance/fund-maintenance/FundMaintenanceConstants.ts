import type { ColumnDef, SortingState, VisibilityState } from "@tanstack/react-table";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { Fund } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import type { FundClassification, FundStatus } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";

export const FundMaintenanceHref = MODULE_ROUTE_MAP.FUND;

export const FundClassificationLabels: Record<FundClassification, string> = {
  PETTY_CASH: "Petty Cash",
  REVOLVING_FUND: "Revolving Fund",
};

export const FundStatusLabels: Record<FundStatus, string> = {
  PENDING_FUNDING: "Pending Funding",
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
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
