import { mapWorkspaceReturnRequest } from "@gr8books/frontend/platform/data/workspace/return-and-refund/WorkspaceReturnAndRefundData";
import type {
  ApproveBillingReturnRequestDto,
  RejectBillingReturnRequestDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  masterRefundRequestsControllerApproveV1,
  masterRefundRequestsControllerListV1,
  masterRefundRequestsControllerRejectV1,
} from "@gr8books/frontend/shared/generated/api/master-refund-requests/master-refund-requests";

export async function GetMasterRefundRequests() {
  return (await masterRefundRequestsControllerListV1()).map(mapWorkspaceReturnRequest);
}

export async function ApproveMasterRefundRequest(requestId: number, payload: ApproveBillingReturnRequestDto) {
  return mapWorkspaceReturnRequest(await masterRefundRequestsControllerApproveV1(requestId, payload));
}

export async function RejectMasterRefundRequest(requestId: number, payload: RejectBillingReturnRequestDto) {
  return mapWorkspaceReturnRequest(await masterRefundRequestsControllerRejectV1(requestId, payload));
}
