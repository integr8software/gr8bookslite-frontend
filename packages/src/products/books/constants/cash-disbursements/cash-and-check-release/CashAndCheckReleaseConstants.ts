import type { ColumnDef, SortingState } from "@tanstack/react-table";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { CashAndCheckReleaseRecordDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export const CashAndCheckReleaseModuleCode = "CCR";
export const CashAndCheckReleaseModuleTitle = "Cash and Check Release";
export const CashAndCheckReleaseHref = MODULE_ROUTE_MAP.CCR;
export const CashAndCheckReleasePaginationStorageKey = "gr8booksneo:cash-and-check-release:pagination";
export const CashAndCheckReleaseTablePreferencesStorageKey = "gr8booksneo:cash-and-check-release:table-preferences";
export const CashAndCheckReleaseTablePreferencesModuleKey = "cash-disbursements:cash-and-check-release";

export const CashAndCheckReleaseTypeOptions = [
  { label: "Cash and checks", value: "all" },
  { label: "Cash", value: "CV" },
  { label: "Check", value: "DV" },
];

export const CashAndCheckReleaseStatusOptions = [
  { label: "All statuses", value: "all" },
  { label: "Unreleased", value: "UNRELEASED" },
  { label: "Released", value: "RELEASED" },
  { label: "Cleared / Encashed", value: "CLEARED" },
  { label: "Cancelled", value: "CANCELLED" },
];

export const CashAndCheckReleaseTableColumns: ColumnDef<CashAndCheckReleaseRecordDto>[] = [
  { accessorKey: "voucherType", header: "Type", size: 90, meta: { label: "Type" } },
  { accessorKey: "checkNo", header: "Check No.", size: 130, meta: { label: "Check No." } },
  { id: "checkDate", accessorFn: (record) => record.checkDate ?? record.documentDate, header: "Date", size: 125, meta: { label: "Date" } },
  { accessorKey: "bankName", header: "Bank", size: 150, meta: { label: "Bank" } },
  { accessorKey: "payee", header: "Payee", size: 180, meta: { label: "Payee" } },
  { accessorKey: "amount", header: "Amount", size: 130, meta: { label: "Amount", className: "text-right" } },
  { accessorKey: "voucherNo", header: "Voucher No.", size: 140, meta: { label: "Voucher No." } },
  { id: "cashAdvanceNos", accessorFn: (record) => record.cashAdvanceNos.join(", "), header: "Cash Advance", size: 150, meta: { label: "Cash Advance" } },
  { accessorKey: "releasedAt", header: "Released", size: 170, meta: { label: "Released" } },
  { accessorKey: "releasedTo", header: "Released To", size: 160, meta: { label: "Released To" } },
  { accessorKey: "clearedAt", header: "Cleared", size: 170, meta: { label: "Cleared" } },
  { accessorKey: "remarks", header: "Remarks", size: 180, meta: { label: "Remarks" } },
  { accessorKey: "releaseStatus", header: "Status", size: 115, meta: { label: "Status", className: "text-center" } },
  { id: "actions", header: "Actions", enableHiding: false, enableSorting: false, size: 220, meta: { label: "Actions", className: "text-center" } },
];

export const CashAndCheckReleaseDateColumns = new Set(["checkDate", "releasedAt", "clearedAt"]);

/** Fixed list column widths (the list has no resizable columns). */
export const CashAndCheckReleaseColumnWidths: Record<string, string> = Object.fromEntries(
  CashAndCheckReleaseTableColumns.map((column) => [column.id ?? ("accessorKey" in column ? String(column.accessorKey) : ""), `${column.size ?? 140}px`]),
);

export const CashAndCheckReleaseDefaultColumnOrder = CashAndCheckReleaseTableColumns.map((column) =>
  column.id ?? ("accessorKey" in column ? String(column.accessorKey) : ""),
);

export const CashAndCheckReleaseDefaultColumnVisibility: Record<string, boolean> = {
  voucherType: true,
  checkNo: true,
  checkDate: true,
  bankName: true,
  payee: true,
  amount: true,
  voucherNo: true,
  cashAdvanceNos: true,
  releasedAt: true,
  releasedTo: false,
  clearedAt: false,
  remarks: false,
  releaseStatus: true,
  actions: true,
};

export const CashAndCheckReleaseDefaultSorting: SortingState = [{ id: "checkDate", desc: true }];

export const CashAndCheckReleaseInitialTableState = {
  columnOrder: CashAndCheckReleaseDefaultColumnOrder,
  columnVisibility: CashAndCheckReleaseDefaultColumnVisibility,
};
