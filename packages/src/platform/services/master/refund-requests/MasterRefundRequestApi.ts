import { mapWorkspaceReturnRequest } from "@gr8books/frontend/platform/data/workspace/return-and-refund/WorkspaceReturnAndRefundData";
import type {
  ApproveBillingReturnRequestDto,
  MasterRefundRequestsControllerListV1Params,
  RejectBillingReturnRequestDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  masterRefundRequestsControllerApproveV1,
  masterRefundRequestsControllerListV1,
  masterRefundRequestsControllerRejectV1,
  masterRefundRequestsControllerRetryRefundV1,
} from "@gr8books/frontend/shared/generated/api/master-refund-requests/master-refund-requests";

export async function GetMasterRefundRequests(params?: MasterRefundRequestsControllerListV1Params) {
  return (await masterRefundRequestsControllerListV1(params)).map(mapWorkspaceReturnRequest);
}

export async function RetryMasterRefundRequest(requestId: number) {
  return mapWorkspaceReturnRequest(await masterRefundRequestsControllerRetryRefundV1(requestId));
}

export async function ApproveMasterRefundRequest(requestId: number, payload: ApproveBillingReturnRequestDto) {
  return mapWorkspaceReturnRequest(await masterRefundRequestsControllerApproveV1(requestId, payload));
}

export async function RejectMasterRefundRequest(requestId: number, payload: RejectBillingReturnRequestDto) {
  return mapWorkspaceReturnRequest(await masterRefundRequestsControllerRejectV1(requestId, payload));
}
