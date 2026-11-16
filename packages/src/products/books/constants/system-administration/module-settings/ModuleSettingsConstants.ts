import type { ColumnDef, SortingState, VisibilityState } from "@tanstack/react-table";
import type {
  CashAdvanceType,
  EmployeeCashAdvanceLimit,
} from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";

export const CashAdvanceTypeTableColumns: ColumnDef<CashAdvanceType>[] = [
  { accessorKey: "name", header: "Cash Advance Type", size: 280, meta: { label: "Cash Advance Type" } },
  { accessorKey: "liquidationTermName", header: "Liquidation Term", size: 240, meta: { label: "Liquidation Term" } },
  { accessorKey: "limit", header: "Limit", size: 180, meta: { label: "Limit", className: "text-right" } },
  { accessorKey: "description", header: "Description", size: 280, meta: { label: "Description" } },
  { accessorKey: "createdByUserId", header: "Created By", size: 160, meta: { label: "Created By" } },
  { accessorKey: "createdAt", header: "Date Created", size: 220, meta: { label: "Date Created" } },
  { accessorKey: "updatedByUserId", header: "Updated By", size: 160, meta: { label: "Updated By" } },
  { accessorKey: "updatedAt", header: "Date Modified", size: 220, meta: { label: "Date Modified" } },
  { accessorKey: "status", header: "Status", size: 140, meta: { label: "Status", className: "text-center" } },
  {
    id: "actions",
    header: "Action",
    size: 128,
    enableSorting: false,
    enableHiding: false,
    meta: { label: "Action", className: "text-center" },
  },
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
export const CashAdvanceTypeTablePaginationStorageKey = "cash-advance-types";
export const CashAdvanceTypeDefaultSorting: SortingState = [{ id: "name", desc: false }];

export const EmployeeCashAdvanceLimitTableColumns: ColumnDef<EmployeeCashAdvanceLimit>[] = [
  { accessorKey: "code", header: "Employee Code", size: 180, meta: { label: "Employee Code" } },
  { accessorKey: "name", header: "Employee Name", size: 360, meta: { label: "Employee Name" } },
  { accessorKey: "limit", header: "Cash Advance Limit", size: 240, meta: { label: "Cash Advance Limit", className: "text-right" } },
  {
    id: "actions",
    header: "Action",
    size: 120,
    enableSorting: false,
    enableHiding: false,
    meta: { label: "Action", className: "text-center" },
  },
];
export const EmployeeCashAdvanceLimitTablePaginationStorageKey = "employee-cash-advance-limits";
export const CashAdvanceLimitSourceOptions = [
  { label: "Cash Advance Type Limit", value: "TYPE" },
  { label: "Employee Cash Advance Limit", value: "EMPLOYEE" },
] as const;

export const ModuleSettingsChoiceLabelClassName = "flex min-h-6 items-center gap-2 text-sm leading-5";
export const ModuleSettingsChoiceInputClassName = "m-0 h-4 w-4 shrink-0 self-center accent-darknavy";
