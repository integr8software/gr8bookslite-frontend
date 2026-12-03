import type {
  WorkspaceReturnReason,
  WorkspaceReturnRefundStatus,
  WorkspaceReturnRequestStatus,
  WorkspaceReturnRequestTableColumnKey,
  WorkspaceReturnTargetType,
} from "@gr8books/frontend/platform/types/workspace/return-and-refund/WorkspaceReturnAndRefundTypes";

export const WorkspaceReturnAndRefundHref = "/workspace/return-and-refund";
export const WorkspaceReturnAndRefundPolicyHref = "/return-and-refund-policy";
export const WorkspaceReturnAndRefundPaginationStorageKey = "workspace-return-and-refund";

export const WorkspaceReturnRequestNotesMaxLength = 255;
export const WorkspaceReturnRefundFailedMessage = "Refund failed — INTEGR8 will retry";

export const WorkspaceReturnReasonOptions = [
  { value: "REQUESTED_BY_CUSTOMER", label: "Requested by customer" },
  { value: "DUPLICATE", label: "Duplicate" },
  { value: "FRAUDULENT", label: "Fraudulent" },
  { value: "OTHERS", label: "Others" },
] as const satisfies readonly { value: WorkspaceReturnReason; label: string }[];

export const WorkspaceReturnTargetTypeLabels = {
  USER: "User",
  BRANCH: "Branch",
  SATELLITE: "Satellite",
  ADDITIONAL_COMPANY: "Additional company",
  SUBSCRIPTION: "Subscription",
} as const satisfies Record<WorkspaceReturnTargetType, string>;

export const WorkspaceReturnRequestStatusOptions = [
  { value: "PENDING_REVIEW", label: "Pending review", className: "bg-skyblue/12 text-darknavy ring-skyblue/22" },
  { value: "APPROVED", label: "Approved", className: "bg-citron/30 text-darknavy ring-citron/45" },
  { value: "REJECTED", label: "Rejected", className: "bg-coralpink/12 text-coralpink ring-coralpink/20" },
  { value: "CANCELED", label: "Canceled", className: "bg-darknavy/5 text-darknavy/60 ring-darknavy/10" },
] as const satisfies readonly { value: WorkspaceReturnRequestStatus; label: string; className: string }[];

export const WorkspaceReturnRefundStatusLabels = {
  PENDING: "Refund pending",
  SUCCEEDED: "Refunded",
  FAILED: "Refund failed",
} as const satisfies Record<NonNullable<WorkspaceReturnRefundStatus>, string>;

export const WorkspaceReturnRequestTableColumns = [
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
  | { key: WorkspaceReturnRequestTableColumnKey; label: string; className: string }
  | { label: string; className: string }
)[];
