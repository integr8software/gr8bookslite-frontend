import {
  mapWorkspaceReturnAndRefundResponse,
  mapWorkspaceReturnRequest,
} from "@gr8books/frontend/platform/data/workspace/return-and-refund/WorkspaceReturnAndRefundData";
import type { CreateBillingReturnRequestDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  workspaceReturnAndRefundControllerCancelV1,
  workspaceReturnAndRefundControllerCreateV1,
  workspaceReturnAndRefundControllerFindAllV1,
} from "@gr8books/frontend/shared/generated/api/workspace-return-and-refund/workspace-return-and-refund";

export async function GetWorkspaceReturnAndRefund() {
  return mapWorkspaceReturnAndRefundResponse(await workspaceReturnAndRefundControllerFindAllV1());
}

export async function CreateWorkspaceReturnRequest(payload: CreateBillingReturnRequestDto) {
  return mapWorkspaceReturnRequest(await workspaceReturnAndRefundControllerCreateV1(payload));
}

export async function CancelWorkspaceReturnRequest(requestId: number) {
  return mapWorkspaceReturnRequest(await workspaceReturnAndRefundControllerCancelV1(requestId));
}
