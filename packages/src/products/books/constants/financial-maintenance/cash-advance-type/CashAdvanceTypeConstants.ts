import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/types/module/module-table/ModuleTableExportTypes";
import type { ColumnDef, ColumnSizingState, SortingState, VisibilityState } from "@tanstack/react-table";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { CashAdvanceType } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-type/CashAdvanceTypeApi";
import type {
  CashAdvanceTypeImportColumnHeader,
  CashAdvanceTypeImportColumnId,
  CashAdvanceTypeImportColumnWidths,
} from "@gr8books/frontend/products/books/types/financial-maintenance/cash-advance-type/CashAdvanceTypeTypes";

export const CashAdvanceTypeHref = MODULE_ROUTE_MAP.CATM;

/** Built-in Default Disbursement Method: Cash releases through a Cash Voucher; Payment Types release through a Disbursement Voucher. */
export const CashAdvanceTypeCashDisbursementMethod = "CASH" as const;
export const CashAdvanceTypeCashDisbursementMethodName = "Cash";
export const CashAdvanceTypeDisbursementMethodHelperText =
  "Cash releases through a Cash Voucher; other methods release through a Disbursement Voucher.";

export const CashAdvanceTypeTableColumns: ColumnDef<CashAdvanceType>[] = [
  { accessorKey: "advanceDisbursementTypeName", header: "Advance Disbursement Type", size: 240, meta: { label: "Advance Disbursement Type" } },
  { accessorKey: "advanceAccountTitle", header: "Account Title", size: 240, meta: { label: "Account Title" } },
  { accessorKey: "advanceAccountCode", header: "Account Code", size: 160, meta: { label: "Account Code" } },
  { accessorKey: "code", header: "CA Type Code", size: 150, meta: { label: "CA Type Code" } },
  { accessorKey: "name", header: "Cash Advance Type Name", size: 280, meta: { label: "Cash Advance Type Name" } },
  { accessorKey: "liquidationTermName", header: "Liquidation Term", size: 220, meta: { label: "Liquidation Term" } },
  { accessorKey: "dueDateBasis", header: "Due Basis", size: 180, meta: { label: "Due Basis" } },
  { accessorKey: "defaultPaymentTypeName", header: "Default Disbursement Method", size: 220, meta: { label: "Default Disbursement Method" } },
  { accessorKey: "limit", header: "Limit", size: 130, meta: { label: "Limit", className: "text-right" } },
  { accessorKey: "description", header: "Description", size: 280, meta: { label: "Description" } },
  { accessorKey: "status", header: "Status", size: 140, meta: { label: "Status", className: "text-center" } },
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

export const CashAdvanceTypeDefaultColumnOrder = CashAdvanceTypeTableColumns.map((column) =>
  "accessorKey" in column ? String(column.accessorKey) : column.id!,
);
export const CashAdvanceTypeDefaultColumnVisibility: VisibilityState = {
  code: false,
  advanceAccountTitle: false,
  advanceAccountCode: false,
  advanceDisbursementTypeName: false,
  dueDateBasis: false,
  defaultPaymentTypeName: false,
  description: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const CashAdvanceTypeDefaultColumnSizing: ColumnSizingState = {};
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
export const CashAdvanceTypeImportHeaders = [
  "Code",
  "Name",
  "Description",
  "Liquidation Term",
  "Limit",
  "Due Date Basis",
  "Default Disbursement Method",
  "Status",
  "Advance Disbursement Type",
] as const;

export const CashAdvanceTypeImportFieldOrder: CashAdvanceTypeImportColumnId[] = [
  "code",
  "name",
  "description",
  "liquidationTerm",
  "limit",
  "dueDateBasis",
  "defaultPaymentMethod",
  "status",
  "advanceAccount",
];

export const CashAdvanceTypeImportDefaultColumnIndexes = Object.fromEntries(
  CashAdvanceTypeImportFieldOrder.map((field, index) => [field, index]),
) as Record<CashAdvanceTypeImportColumnId, number>;

export const CashAdvanceTypeImportDefaultColumnWidths: CashAdvanceTypeImportColumnWidths = {
  code: 150,
  name: 220,
  description: 240,
  liquidationTerm: 190,
  limit: 140,
  dueDateBasis: 210,
  defaultPaymentMethod: 220,
  status: 130,
  advanceAccount: 240,
};

export const CashAdvanceTypeImportColumnHeaders: CashAdvanceTypeImportColumnHeader[] = [
  { className: "px-3", id: "code", label: "Code" },
  { className: "px-3", id: "name", label: "Name *" },
  { className: "px-3", id: "description", label: "Description" },
  { className: "px-3", id: "liquidationTerm", label: "Liquidation Term" },
  { className: "px-3 text-right", id: "limit", label: "Limit" },
  { className: "px-3", id: "dueDateBasis", label: "Due Date Basis" },
  { className: "px-3", id: "defaultPaymentMethod", label: "Default Disbursement Method" },
  { className: "px-3", id: "status", label: "Status" },
  { className: "px-3", id: "advanceAccount", label: "Advance Disbursement Type *" },
];

export const CashAdvanceTypeImportPreviewColumnCount = CashAdvanceTypeImportFieldOrder.length + 1;

export const CashAdvanceTypeImportDueDateBasisValues = ["", "CASH_RELEASE", "ACTUAL_ARRIVAL"] as const;
export const CashAdvanceTypeImportStatusValues = ["ACTIVE", "INACTIVE"] as const;
export const CashAdvanceTypeImportStatusLabels: Record<(typeof CashAdvanceTypeImportStatusValues)[number], string> = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
};

export const CashAdvanceTypeExportColumns: ModuleTableExportColumn<CashAdvanceType>[] = [
  { header: "Code", value: "code" },
  { header: "Name", value: "name" },
  { header: "Description", value: "description" },
  { header: "Liquidation Term", value: "liquidationTermName" },
  { header: "Limit", value: "limit" },
  { header: "Due Date Basis", value: "dueDateBasis" },
  { header: "Default Disbursement Method", value: "defaultPaymentTypeName" },
  { header: "Status", value: "status" },
  { header: "Advance Disbursement Type", value: "advanceDisbursementTypeName" },
  { header: "Account Code", value: "advanceAccountCode" },
  { header: "Account Title", value: "advanceAccountTitle" },
];
