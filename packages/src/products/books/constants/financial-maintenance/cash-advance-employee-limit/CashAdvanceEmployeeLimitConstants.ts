import type { ColumnDef } from "@tanstack/react-table";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";

export const CashAdvanceEmployeeLimitHref = MODULE_ROUTE_MAP.CAEL;

export const EmployeeCashAdvanceLimitTableColumns: ColumnDef<EmployeeCashAdvanceLimit>[] = [
  { accessorKey: "code", header: "Employee Code", size: 180, meta: { label: "Employee Code" } },
  { accessorKey: "name", header: "Employee Name", size: 360, meta: { label: "Employee Name" } },
  { accessorKey: "limit", header: "Cash Advance Limit", size: 240, meta: { label: "Cash Advance Limit", className: "text-right" } },
  { id: "actions", header: "Action", size: 120, enableSorting: false, enableHiding: false, meta: { label: "Action", className: "text-center" } },
];
export const EmployeeCashAdvanceLimitTablePaginationStorageKey = "employee-cash-advance-limits";
