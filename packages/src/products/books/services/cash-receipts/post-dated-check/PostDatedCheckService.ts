import {
  createSavedPostDatedCheckAttachments,
  getPostDatedCheckSourceId,
} from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckData";
import type {
  PostDatedCheckFormValues,
  PostDatedCheckType,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { CreatePostDatedCheckDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  postDatedCheckControllerAvailableChecksV1,
  postDatedCheckControllerCancelV1,
  postDatedCheckControllerCreateV1,
  postDatedCheckControllerListV1,
  postDatedCheckControllerMonitoringV1,
  postDatedCheckControllerOneV1,
  postDatedCheckControllerPartiesV1,
  postDatedCheckControllerPermissionsV1,
  postDatedCheckControllerSubmitV1,
  postDatedCheckControllerTransactionNumberV1,
  postDatedCheckControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/post-dated-check/post-dated-check";

export function listPostDatedChecks(branchUnitId: number) {
  return postDatedCheckControllerListV1({ branchUnitId });
}

export function listPostDatedCheckMonitoring(branchUnitId: number) {
  return postDatedCheckControllerMonitoringV1({ branchUnitId });
}

export function getPostDatedCheckPermissions(branchUnitId: number) {
  return postDatedCheckControllerPermissionsV1({ branchUnitId });
}

export function getPostDatedCheck(id: string) {
  return postDatedCheckControllerOneV1(id);
}

export function getPostDatedCheckParties(branchUnitId: number, type: PostDatedCheckType) {
  return postDatedCheckControllerPartiesV1({ branchUnitId, type });
}

export function getPostDatedCheckNumber(branchUnitId: number) {
  return postDatedCheckControllerTransactionNumberV1({ branchUnitId });
}

export function getAvailablePostDatedChecks(branchUnitId: number, partyId: string, excludeRegistryId?: string) {
  return postDatedCheckControllerAvailableChecksV1({ branchUnitId, partyId, ...(excludeRegistryId ? { excludeRegistryId } : {}) });
}

export function createPostDatedCheck(values: PostDatedCheckFormValues, branchUnitId: number, attachments?: TransactionAttachment[]) {
  return postDatedCheckControllerCreateV1(createRequestBody(values, branchUnitId, attachments));
}

/** Without attachments, the backend keeps the saved files. */
export function updatePostDatedCheck(
  id: string,
  values: PostDatedCheckFormValues,
  branchUnitId: number,
  attachments?: TransactionAttachment[],
) {
  return postDatedCheckControllerUpdateV1(id, createRequestBody(values, branchUnitId, attachments));
}

export function submitPostDatedCheck(id: string) {
  return postDatedCheckControllerSubmitV1(id);
}

export function cancelPostDatedCheck(id: string) {
  return postDatedCheckControllerCancelV1(id);
}

function createRequestBody(
  values: PostDatedCheckFormValues,
  branchUnitId: number,
  attachments?: TransactionAttachment[],
): CreatePostDatedCheckDto {
  return {
    branchUnitId,
    registryNo: values.registryNo.trim(),
    registryDate: values.registryDate,
    partyId: values.partyId,
    type: values.type,
    remarks: values.remarks.trim(),
    ...(attachments ? { attachments: createSavedPostDatedCheckAttachments(attachments) } : {}),
    details:
      values.type === "Release"
        ? values.details.map((detail) => ({ sourceDetailId: getPostDatedCheckSourceId(detail) }))
        : values.details.map((detail) => ({
            pdcDate: detail.pdcDate,
            pdcBank: detail.pdcBank.trim(),
            pdcNo: detail.pdcNo.trim(),
            referenceNo: detail.referenceNo.trim(),
            amount: detail.amount,
          })),
  };
}
