import type {
  ApproveBillingReturnRequestDto,
  MasterRefundRequestsControllerListV1Params,
  RejectBillingReturnRequestDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  MasterRefundRequestRecord,
  MasterRefundRequestStatusFilter,
  MasterRefundRequestSummary,
} from "@gr8books/frontend/platform/types/master/refund-requests/MasterRefundRequestTypes";

export function getMasterRefundRequestSummary(records: MasterRefundRequestRecord[]): MasterRefundRequestSummary {
  return {
    pending: records.filter((record) => record.status === "PENDING_REVIEW").length,
    approved: records.filter((record) => record.status === "APPROVED").length,
    rejected: records.filter((record) => record.status === "REJECTED").length,
    refundedAmount: records
      .filter((record) => record.refundStatus === "SUCCEEDED")
      .reduce((total, record) => total + (record.approvedAmount ?? 0), 0),
  };
}

export function createMasterRefundApprovePayload(pesos: number, notes: string | undefined): ApproveBillingReturnRequestDto {
  return { amountInCents: Math.round(pesos * 100), ...(notes && { reviewNotes: notes }) };
}

export function createMasterRefundRejectPayload(notes: string): RejectBillingReturnRequestDto {
  return { reviewNotes: notes };
}

/** An approved request whose refund FAILED (e.g. settled by webhook after an unknown outcome) can be re-sent. */
export function isMasterRefundRetryable(record: MasterRefundRequestRecord) {
  return record.status === "APPROVED" && record.refundStatus === "FAILED";
}

/** The API caps the list at 500 rows, so the status filter is applied server-side. */
export function toMasterRefundListParams(status: MasterRefundRequestStatusFilter): MasterRefundRequestsControllerListV1Params | undefined {
  return status === "ALL" ? undefined : { status };
}
