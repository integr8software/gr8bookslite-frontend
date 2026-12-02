import type {
  MasterRefundRequestStatusFilter,
  MasterRefundRequestTableColumnKey,
} from "@gr8books/frontend/platform/types/master/refund-requests/MasterRefundRequestTypes";

export const MasterRefundRequestHref = "/master/refund-requests";
export const MasterRefundRequestPaginationStorageKey = "master-refund-requests";
export const MasterRefundRequestNotesMaxLength = 255;
export const MasterRefundRequestPendingRefundMessage = "Refund sent; awaiting PayMongo confirmation.";

export const MasterRefundRequestStatusFilterOptions = [
  { value: "PENDING_REVIEW", label: "Pending review" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELED", label: "Canceled" },
  { value: "ALL", label: "All statuses" },
] as const satisfies readonly { value: MasterRefundRequestStatusFilter; label: string }[];

export const MasterRefundRequestTableColumns = [
  { key: "companyName", label: "Company", className: "w-[14rem]" },
  { key: "targetLabel", label: "Item", className: "w-[15rem]" },
  { key: "invoiceNo", label: "Invoice No.", className: "w-[11rem]" },
  { key: "reason", label: "Reason", className: "w-[13rem]" },
  { key: "suggestedAmount", label: "Suggested", className: "w-[9rem]" },
  { key: "approvedAmount", label: "Approved", className: "w-[9rem]" },
  { key: "status", label: "Status", className: "w-[10rem]" },
  { key: "refundStatus", label: "Refund status", className: "w-[10rem]" },
  { key: "createdAt", label: "Requested on", className: "w-[11rem]" },
  { label: "Actions", className: "w-[6rem] text-right" },
] as const satisfies readonly (
  | { key: MasterRefundRequestTableColumnKey; label: string; className: string }
  | { label: string; className: string }
)[];
