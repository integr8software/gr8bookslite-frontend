import type { ColumnOrderState, SortingState, VisibilityState } from "@tanstack/react-table";
import type { AcknowledgementReceiptStatus } from "@gr8books/frontend/products/books/types/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptTypes";

export const AcknowledgementReceiptHref = "/books/cash-receipts/acknowledgement-receipt";

export const AcknowledgementReceiptStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Posted: "Posted",
} as const satisfies Record<string, AcknowledgementReceiptStatus>;

export const EditableAcknowledgementReceiptStatuses: readonly AcknowledgementReceiptStatus[] = [
  AcknowledgementReceiptStatuses.Draft,
  AcknowledgementReceiptStatuses.ForApproval,
];

export const AcknowledgementReceiptStatusFilterOptions = [
  { label: "All statuses", value: "all" },
  { label: "Draft", value: AcknowledgementReceiptStatuses.Draft },
  { label: "For Approval", value: AcknowledgementReceiptStatuses.ForApproval },
  { label: "Posted", value: AcknowledgementReceiptStatuses.Posted },
  { label: "Disapproved", value: AcknowledgementReceiptStatuses.Disapproved },
  { label: "Cancelled", value: AcknowledgementReceiptStatuses.Cancelled },
] as const;

export const AcknowledgementReceiptStatusFilters = [
  "all",
  AcknowledgementReceiptStatuses.Draft,
  AcknowledgementReceiptStatuses.ForApproval,
  AcknowledgementReceiptStatuses.Posted,
  AcknowledgementReceiptStatuses.Disapproved,
  AcknowledgementReceiptStatuses.Cancelled,
] as const;

export const AcknowledgementReceiptTablePaginationStorageKey = "cash-receipts-acknowledgement-receipt";

export const AcknowledgementReceiptActionTabs = [
  { id: "details", label: "Details" },
  { id: "attachments", label: "Attachments" },
] as const;

export const AcknowledgementReceiptStorageKey = "gr8books.acknowledgement-receipt.receipts";
export const AcknowledgementReceiptCodeLabel = "AR";
export const AcknowledgementReceiptLabel = "Acknowledgement Receipt";
export const AcknowledgementReceiptDescription =
  "Search acknowledgement receipt transactions, review linked parties, and create or update collection entries.";
export const AcknowledgementReceiptTableTitle = "Acknowledgement receipt entries";

export const AcknowledgementReceiptTablePreferencesStorageKey = "gr8booksneo:acknowledgement-receipt:table-preferences";
export const AcknowledgementReceiptTablePreferencesModuleKey = "cash-receipts:acknowledgement-receipt";
export const AcknowledgementReceiptDefaultColumnOrder: ColumnOrderState = [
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
export const AcknowledgementReceiptDefaultColumnVisibility: VisibilityState = {
  currency: false,
  exchangeRate: false,
  remarks: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const AcknowledgementReceiptDefaultSorting: SortingState = [{ id: "receiptDate", desc: true }];
