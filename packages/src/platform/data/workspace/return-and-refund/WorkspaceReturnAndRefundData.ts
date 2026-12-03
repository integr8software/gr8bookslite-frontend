import type {
  CreateBillingReturnRequestDto,
  WorkspaceReturnAndRefundResponseDto,
  WorkspaceReturnRequestItemResponseDto,
  WorkspaceReturnableItemResponseDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { formatWorkspaceBillingExactAmount } from "@gr8books/frontend/platform/data/workspace/billing-and-subscription/WorkspaceBillingSubscriptionData";
import type {
  WorkspaceReturnAndRefundData,
  WorkspaceReturnAndRefundSummary,
  WorkspaceReturnRequestFormValues,
  WorkspaceReturnRequestRecord,
  WorkspaceReturnableItemRecord,
} from "@gr8books/frontend/platform/types/workspace/return-and-refund/WorkspaceReturnAndRefundTypes";

const centavosToPesos = (value: number) => value / 100;

export function mapWorkspaceReturnRequest(dto: WorkspaceReturnRequestItemResponseDto): WorkspaceReturnRequestRecord {
  return {
    id: dto.id,
    companyName: dto.companyName,
    targetType: dto.targetType,
    targetLabel: dto.targetLabel,
    invoiceNo: dto.invoiceNo,
    reason: dto.reason,
    notes: dto.notes,
    reviewNotes: dto.reviewNotes,
    suggestedAmount: centavosToPesos(dto.suggestedAmountInCents),
    approvedAmount: dto.approvedAmountInCents === null ? null : centavosToPesos(dto.approvedAmountInCents),
    status: dto.status,
    refundStatus: dto.refundStatus,
    createdAt: dto.createdAt,
  };
}

export function mapWorkspaceReturnableItem(dto: WorkspaceReturnableItemResponseDto): WorkspaceReturnableItemRecord {
  return {
    key: `${dto.paymentAttemptId}:${dto.targetType}`,
    companyName: dto.companyName,
    paymentAttemptId: dto.paymentAttemptId,
    invoiceNo: dto.invoiceNo,
    paidAt: dto.paidAt,
    refundableAmount: centavosToPesos(dto.refundableInCents),
    suggestedAmount: centavosToPesos(dto.suggestedAmountInCents),
    targetType: dto.targetType,
    targets: dto.targets,
  };
}

export function mapWorkspaceReturnAndRefundResponse(response: WorkspaceReturnAndRefundResponseDto): WorkspaceReturnAndRefundData {
  return {
    requests: response.requests.map(mapWorkspaceReturnRequest),
    returnableItems: response.returnableItems.map(mapWorkspaceReturnableItem),
  };
}

export function getWorkspaceReturnAndRefundSummary(requests: WorkspaceReturnRequestRecord[]): WorkspaceReturnAndRefundSummary {
  return {
    pending: requests.filter((request) => request.status === "PENDING_REVIEW").length,
    approved: requests.filter((request) => request.status === "APPROVED").length,
    rejected: requests.filter((request) => request.status === "REJECTED").length,
    refundedAmount: requests
      .filter((request) => request.refundStatus === "SUCCEEDED")
      .reduce((total, request) => total + (request.approvedAmount ?? 0), 0),
  };
}

export function formatWorkspaceReturnAmount(value: number) {
  return `₱${formatWorkspaceBillingExactAmount(value)}`;
}

export function createWorkspaceReturnRequestPayload(
  item: WorkspaceReturnableItemRecord,
  values: Pick<WorkspaceReturnRequestFormValues, "targetId" | "reason" | "notes">,
): CreateBillingReturnRequestDto {
  const notes = values.notes.trim();

  return {
    paymentAttemptId: item.paymentAttemptId,
    targetType: item.targetType,
    ...(values.targetId !== null && (item.targetType === "USER" ? { targetUserId: values.targetId } : { targetUnitId: values.targetId })),
    reason: values.reason,
    ...(notes && { notes }),
  };
}
