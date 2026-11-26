import type { ColumnDef, SortingState } from "@tanstack/react-table";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { CheckReleasingRecordDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export const CheckReleasingModuleCode = "CHKR";
export const CheckReleasingModuleTitle = "Check Releasing";
export const CheckReleasingHref = MODULE_ROUTE_MAP.CHKR;
export const CheckReleasingPaginationStorageKey = "gr8booksneo:check-releasing:pagination";
export const CheckReleasingTablePreferencesStorageKey = "gr8booksneo:check-releasing:table-preferences";
export const CheckReleasingTablePreferencesModuleKey = "cash-disbursement:check-releasing";

export const CheckReleasingStatusOptions = [
  { label: "All statuses", value: "all" },
  { label: "Unreleased", value: "UNRELEASED" },
  { label: "Released", value: "RELEASED" },
  { label: "Cleared", value: "CLEARED" },
  { label: "Cancelled", value: "CANCELLED" },
];

export const CheckReleasingTableColumns: ColumnDef<CheckReleasingRecordDto>[] = [
  { accessorKey: "checkNo", header: "Check No.", size: 130, meta: { label: "Check No." } },
  { accessorKey: "checkDate", header: "Check Date", size: 125, meta: { label: "Check Date" } },
  { accessorKey: "bankName", header: "Bank", size: 150, meta: { label: "Bank" } },
  { accessorKey: "payee", header: "Payee", size: 180, meta: { label: "Payee" } },
  { accessorKey: "amount", header: "Amount", size: 130, meta: { label: "Amount", className: "text-right" } },
  { accessorKey: "dvNo", header: "DV No.", size: 140, meta: { label: "DV No." } },
  { id: "cashAdvanceNos", accessorFn: (record) => record.cashAdvanceNos.join(", "), header: "Cash Advance", size: 150, meta: { label: "Cash Advance" } },
  { accessorKey: "releasedAt", header: "Release Date", size: 125, meta: { label: "Release Date" } },
  { accessorKey: "releasedTo", header: "Released To", size: 160, meta: { label: "Released To" } },
  { accessorKey: "clearedAt", header: "Cleared Date", size: 125, meta: { label: "Cleared Date" } },
  { accessorKey: "remarks", header: "Remarks", size: 180, meta: { label: "Remarks" } },
  { accessorKey: "releaseStatus", header: "Status", size: 115, meta: { label: "Status", className: "text-center" } },
  { id: "actions", header: "Actions", enableHiding: false, enableSorting: false, size: 220, meta: { label: "Actions", className: "text-center" } },
];

export const CheckReleasingDateColumns = new Set(["checkDate", "releasedAt", "clearedAt"]);

/** Fixed list column widths (the list has no resizable columns). */
export const CheckReleasingColumnWidths: Record<string, string> = Object.fromEntries(
  CheckReleasingTableColumns.map((column) => [column.id ?? ("accessorKey" in column ? String(column.accessorKey) : ""), `${column.size ?? 140}px`]),
);

export const CheckReleasingDefaultColumnOrder = CheckReleasingTableColumns.map((column) =>
  column.id ?? ("accessorKey" in column ? String(column.accessorKey) : ""),
);

export const CheckReleasingDefaultColumnVisibility: Record<string, boolean> = {
  checkNo: true,
  checkDate: true,
  bankName: true,
  payee: true,
  amount: true,
  dvNo: true,
  cashAdvanceNos: true,
  releasedAt: true,
  releasedTo: false,
  clearedAt: false,
  remarks: false,
  releaseStatus: true,
  actions: true,
};

export const CheckReleasingDefaultSorting: SortingState = [{ id: "checkDate", desc: true }];

export const CheckReleasingInitialTableState = {
  columnOrder: CheckReleasingDefaultColumnOrder,
  columnVisibility: CheckReleasingDefaultColumnVisibility,
};
