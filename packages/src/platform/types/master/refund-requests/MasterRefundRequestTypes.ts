import type {
  WorkspaceReturnRequestRecord,
  WorkspaceReturnRequestStatus,
} from "@gr8books/frontend/platform/types/workspace/return-and-refund/WorkspaceReturnAndRefundTypes";

/** Same item shape as the workspace module, plus the company id. Amounts are in pesos. */
export type MasterRefundRequestRecord = WorkspaceReturnRequestRecord;

export type MasterRefundRequestStatusFilter = WorkspaceReturnRequestStatus | "ALL";

export type MasterRefundRequestSummary = {
  pending: number;
  approved: number;
  rejected: number;
  /** Pesos. */
  refundedAmount: number;
};

export type MasterRefundRequestTableColumnKey =
  | "companyName"
  | "targetLabel"
  | "invoiceNo"
  | "reason"
  | "suggestedAmount"
  | "approvedAmount"
  | "status"
  | "refundStatus"
  | "createdAt";

export type MasterRefundRequestDecision = "approve" | "reject";

/** Dialog form state; `amount` is the text of the pesos input. */
export type MasterRefundRequestReviewFormValues = {
  decision: MasterRefundRequestDecision;
  amount: string;
  notes: string;
};
