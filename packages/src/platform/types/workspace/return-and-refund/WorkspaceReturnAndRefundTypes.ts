import type {
  CreateBillingReturnRequestDtoReason,
  WorkspaceReturnRequestItemResponseDtoRefundStatus,
  WorkspaceReturnRequestItemResponseDtoStatus,
  WorkspaceReturnableItemResponseDtoTargetType,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type WorkspaceReturnTargetType = WorkspaceReturnableItemResponseDtoTargetType;
export type WorkspaceReturnReason = CreateBillingReturnRequestDtoReason;
export type WorkspaceReturnRequestStatus = WorkspaceReturnRequestItemResponseDtoStatus;
export type WorkspaceReturnRefundStatus = WorkspaceReturnRequestItemResponseDtoRefundStatus;

export type WorkspaceReturnRequestRecord = {
  id: number;
  companyName: string;
  targetType: WorkspaceReturnTargetType;
  targetLabel: string;
  invoiceNo: string;
  reason: WorkspaceReturnReason;
  notes: string | null;
  reviewNotes: string | null;
  /** Pesos. */
  suggestedAmount: number;
  /** Pesos. */
  approvedAmount: number | null;
  status: WorkspaceReturnRequestStatus;
  refundStatus: WorkspaceReturnRefundStatus;
  createdAt: string;
};

export type WorkspaceReturnableItemRecord = {
  /** `paymentAttemptId:targetType`; one invoice can offer several target types. */
  key: string;
  companyName: string;
  paymentAttemptId: number;
  invoiceNo: string;
  paidAt: string;
  /** Pesos. */
  refundableAmount: number;
  /** Pesos. */
  suggestedAmount: number;
  targetType: WorkspaceReturnTargetType;
  targets: { id: number; label: string }[];
};

export type WorkspaceReturnAndRefundData = {
  requests: WorkspaceReturnRequestRecord[];
  returnableItems: WorkspaceReturnableItemRecord[];
};

export type WorkspaceReturnAndRefundSummary = {
  pending: number;
  approved: number;
  rejected: number;
  /** Pesos. */
  refundedAmount: number;
};

export type WorkspaceReturnRequestTableColumnKey =
  | "companyName"
  | "targetLabel"
  | "invoiceNo"
  | "reason"
  | "suggestedAmount"
  | "approvedAmount"
  | "status"
  | "refundStatus"
  | "createdAt";

/** Dialog form state; ids are numbers once picked. */
export type WorkspaceReturnRequestFormValues = {
  itemKey: string;
  targetId: number | null;
  reason: WorkspaceReturnReason;
  notes: string;
};
