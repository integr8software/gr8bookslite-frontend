import type { ColumnDef, SortingState, VisibilityState } from "@tanstack/react-table";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { CashAdvanceType } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-type/CashAdvanceTypeApi";

export const CashAdvanceTypeHref = MODULE_ROUTE_MAP.CATM;

export const CashAdvanceTypeTableColumns: ColumnDef<CashAdvanceType>[] = [
  { accessorKey: "code", header: "Cash Advance Type Code", size: 170, meta: { label: "Cash Advance Type Code" } },
  { accessorKey: "name", header: "Cash Advance Type", size: 280, meta: { label: "Cash Advance Type" } },
  { accessorKey: "liquidationTermName", header: "Liquidation Term", size: 240, meta: { label: "Liquidation Term" } },
  { accessorKey: "dueDateBasis", header: "Due Basis", size: 180, meta: { label: "Due Basis" } },
  { accessorKey: "defaultPaymentTypeName", header: "Default Payment Method", size: 200, meta: { label: "Default Payment Method" } },
  { accessorKey: "limit", header: "Limit", size: 180, meta: { label: "Limit", className: "text-right" } },
  { accessorKey: "description", header: "Description", size: 280, meta: { label: "Description" } },
  { accessorKey: "createdByUserId", header: "Created By", size: 160, meta: { label: "Created By" } },
  { accessorKey: "createdAt", header: "Date Created", size: 220, meta: { label: "Date Created" } },
  { accessorKey: "updatedByUserId", header: "Updated By", size: 160, meta: { label: "Updated By" } },
  { accessorKey: "updatedAt", header: "Date Modified", size: 220, meta: { label: "Date Modified" } },
  { accessorKey: "status", header: "Status", size: 140, meta: { label: "Status", className: "text-center" } },
  { id: "actions", header: "Action", size: 128, enableSorting: false, enableHiding: false, meta: { label: "Action", className: "text-center" } },
];

export const CashAdvanceTypeDefaultColumnOrder = CashAdvanceTypeTableColumns.map((column) =>
  "accessorKey" in column ? String(column.accessorKey) : column.id!,
);
export const CashAdvanceTypeDefaultColumnVisibility: VisibilityState = {
  description: false,
  createdByUserId: false,
  createdAt: false,
  updatedByUserId: false,
  updatedAt: false,
};
// Liquidation clock start for a Cash Advance Type. Empty inherits the Module Settings default.
export const CashAdvanceTypeDueDateBasisOptions = [
  { value: "", label: "Use Module Settings default" },
  { value: "CASH_RELEASE", label: "Fund Release" },
  { value: "ACTUAL_ARRIVAL", label: "Travel Arrival" },
] as const;

export function formatCashAdvanceTypeDueDateBasis(value: string | null | undefined) {
  return CashAdvanceTypeDueDateBasisOptions.find((option) => option.value === (value ?? ""))?.label ?? "";
}

export const CashAdvanceTypeTablePaginationStorageKey = "cash-advance-types";
export const CashAdvanceTypeDefaultSorting: SortingState = [{ id: "name", desc: false }];
