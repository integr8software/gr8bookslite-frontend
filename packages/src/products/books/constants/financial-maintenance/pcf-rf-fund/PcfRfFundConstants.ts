import type { ColumnDef, SortingState, VisibilityState } from "@tanstack/react-table";
import type { PcfRfFund } from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";

export { PcfRfFundHref, PcfRfFundModuleCode } from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";

export const PcfRfFundModuleTitle = "PCF/RF Fund Maintenance";
export const PcfRfFundPaginationStorageKey = "gr8booksneo.pcf-rf-funds.pagination.v1";
export const PcfRfFundTablePreferencesStorageKey = "gr8booksneo:pcf-rf-funds:table-preferences:v1";
export const PcfRfFundTablePreferencesModuleKey = "financial-maintenance:pcf-rf-funds";
export const PcfRfFundDefaultSorting: SortingState = [{ id: "fundCode", desc: false }];

export const PcfRfFundTypeOptions = [
  { value: "PETTY_CASH", name: "Petty Cash", label: "PCF" },
  { value: "REVOLVING_FUND", name: "Revolving Fund", label: "RF" },
] as const;

export const PcfRfFundTableColumns: ColumnDef<PcfRfFund>[] = [
  { accessorKey: "fundCode", header: "Fund Code", size: 130, meta: { label: "Fund Code" } },
  { accessorKey: "fundName", header: "Fund Name", size: 220, meta: { label: "Fund Name" } },
  { accessorKey: "fundType", header: "Fund Type", size: 130, meta: { label: "Fund Type" } },
  { accessorKey: "custodianName", header: "Custodian", size: 180, meta: { label: "Custodian" } },
  { accessorKey: "authorizedAmount", header: "Authorized Amount", size: 150, meta: { label: "Authorized Amount", className: "text-right" } },
  { accessorKey: "location", header: "Location", size: 150, meta: { label: "Location" } },
  { accessorKey: "updatedAt", header: "Date Modified", size: 150, meta: { label: "Date Modified" } },
  { accessorKey: "isActive", header: "Status", size: 105, meta: { label: "Status", className: "text-center" } },
  { id: "actions", header: "Actions", enableHiding: false, enableSorting: false, size: 130, meta: { label: "Actions", className: "text-center" } },
];

export const PcfRfFundDefaultColumnOrder = PcfRfFundTableColumns.map((column) => column.id ?? ("accessorKey" in column ? String(column.accessorKey) : ""));
export const PcfRfFundDefaultColumnVisibility: VisibilityState = { updatedAt: false };
