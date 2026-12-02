import type {
  ApproveBillingReturnRequestDto,
  RejectBillingReturnRequestDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  MasterRefundRequestRecord,
  MasterRefundRequestStatusFilter,
  MasterRefundRequestSummary,
} from "@gr8books/frontend/platform/types/master/refund-requests/MasterRefundRequestTypes";

export function filterMasterRefundRequests(records: MasterRefundRequestRecord[], status: MasterRefundRequestStatusFilter) {
  return status === "ALL" ? records : records.filter((record) => record.status === status);
}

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
