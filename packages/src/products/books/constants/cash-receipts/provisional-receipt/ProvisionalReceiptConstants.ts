import type { ColumnOrderState, SortingState, VisibilityState } from "@tanstack/react-table";
import type { ProvisionalReceiptStatus } from "@gr8books/frontend/products/books/types/cash-receipts/provisional-receipt/ProvisionalReceiptTypes";

export const ProvisionalReceiptHref = "/books/cash-receipts/provisional-receipt";
export const ProvisionalReceiptModuleCode = "PVR";

export const ProvisionalReceiptStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Posted: "Posted",
} as const satisfies Record<string, ProvisionalReceiptStatus>;

export const EditableProvisionalReceiptStatuses: readonly ProvisionalReceiptStatus[] = [
  ProvisionalReceiptStatuses.Draft,
  ProvisionalReceiptStatuses.ForApproval,
];

export const ProvisionalReceiptStatusFilterOptions = [
  { label: "All statuses", value: "all" },
  { label: "Draft", value: ProvisionalReceiptStatuses.Draft },
  { label: "For Approval", value: ProvisionalReceiptStatuses.ForApproval },
  { label: "Posted", value: ProvisionalReceiptStatuses.Posted },
  { label: "Disapproved", value: ProvisionalReceiptStatuses.Disapproved },
  { label: "Cancelled", value: ProvisionalReceiptStatuses.Cancelled },
] as const;

export const ProvisionalReceiptStatusFilters = [
  "all",
  ProvisionalReceiptStatuses.Draft,
  ProvisionalReceiptStatuses.ForApproval,
  ProvisionalReceiptStatuses.Posted,
  ProvisionalReceiptStatuses.Disapproved,
  ProvisionalReceiptStatuses.Cancelled,
] as const;

export const ProvisionalReceiptTablePaginationStorageKey = "cash-receipts-provisional-receipt";

export const ProvisionalReceiptActionTabs = [
  { id: "details", label: "Details" },
  { id: "attachments", label: "Attachments" },
] as const;

export const ProvisionalReceiptStorageKey = "gr8books.provisional-receipt.receipts";
export const ProvisionalReceiptCodeLabel = "PVR";
export const ProvisionalReceiptLabel = "Provisional Receipt";
export const ProvisionalReceiptDescription =
  "Search provisional receipt transactions, review linked parties, and create or update collection entries.";
export const ProvisionalReceiptTableTitle = "Provisional receipt entries";

export const ProvisionalReceiptTablePreferencesStorageKey = "gr8booksneo:provisional-receipt:table-preferences";
export const ProvisionalReceiptTablePreferencesModuleKey = "cash-receipts:provisional-receipt";
export const ProvisionalReceiptDefaultColumnOrder: ColumnOrderState = [
  "receiptNo",
  "receiptDate",
  "customerName",
  "paymentMethod",
  "currency",
  "exchangeRate",
  "amount",
  "status",
  "remarks",
  "createdBy",
  "createdAt",
  "updatedBy",
  "updatedAt",
  "actions",
];
export const ProvisionalReceiptDefaultColumnVisibility: VisibilityState = {
  currency: false,
  exchangeRate: false,
  remarks: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const ProvisionalReceiptDefaultSorting: SortingState = [{ id: "receiptDate", desc: true }];
