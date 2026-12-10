import type { ColumnOrderState, SortingState, VisibilityState } from "@tanstack/react-table";
import type { OfficialReceiptStatus } from "@gr8books/frontend/products/books/types/cash-receipts/official-receipt/OfficialReceiptTypes";

export const OfficialReceiptHref = "/books/cash-receipts/official-receipt";

export const OfficialReceiptStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Posted: "Posted",
} as const satisfies Record<string, OfficialReceiptStatus>;

export const EditableOfficialReceiptStatuses: readonly OfficialReceiptStatus[] = [
  OfficialReceiptStatuses.Draft,
  OfficialReceiptStatuses.ForApproval,
];

export const OfficialReceiptStatusFilterOptions = [
  { label: "All statuses", value: "all" },
  { label: "Draft", value: OfficialReceiptStatuses.Draft },
  { label: "For Approval", value: OfficialReceiptStatuses.ForApproval },
  { label: "Posted", value: OfficialReceiptStatuses.Posted },
  { label: "Disapproved", value: OfficialReceiptStatuses.Disapproved },
  { label: "Cancelled", value: OfficialReceiptStatuses.Cancelled },
] as const;

export const OfficialReceiptStatusFilters = [
  "all",
  OfficialReceiptStatuses.Draft,
  OfficialReceiptStatuses.ForApproval,
  OfficialReceiptStatuses.Posted,
  OfficialReceiptStatuses.Disapproved,
  OfficialReceiptStatuses.Cancelled,
] as const;

export const OfficialReceiptTablePaginationStorageKey = "cash-receipts-official-receipt";

export const OfficialReceiptActionTabs = [
  { id: "details", label: "Details" },
  { id: "attachments", label: "Attachments" },
] as const;

export const OfficialReceiptTablePreferencesStorageKey = "gr8booksneo:official-receipt:table-preferences";
export const OfficialReceiptTablePreferencesModuleKey = "cash-receipts:official-receipt";
export const OfficialReceiptDefaultColumnOrder: ColumnOrderState = [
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
export const OfficialReceiptDefaultColumnVisibility: VisibilityState = {
  currency: false,
  exchangeRate: false,
  remarks: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const OfficialReceiptDefaultSorting: SortingState = [{ id: "receiptDate", desc: true }];
