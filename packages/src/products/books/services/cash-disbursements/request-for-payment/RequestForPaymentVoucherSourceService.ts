"use client";

import { requestForPaymentControllerFindVoucherSourceCandidatesV1 } from "@gr8books/frontend/shared/generated/api/request-for-payment/request-for-payment";
import type {
  RequestForPaymentVoucherCandidateDto,
  RequestForPaymentVoucherCandidateLineDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { RequestForPaymentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentService";
import type { RequestForPaymentVoucherType } from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";

/** Approved Request for Payment a Cash or Disbursement Voucher can pay, with what is left to pay. */
export type RequestForPaymentVoucherCandidate = RequestForPaymentVoucherCandidateDto;
export type RequestForPaymentVoucherCandidateLine = RequestForPaymentVoucherCandidateLineDto;

export const RequestForPaymentVoucherSourceQueryKeys = {
  candidates: (voucherType: RequestForPaymentVoucherType, companyId: number | null, branchUnitId: number | null, filters: Record<string, string | undefined>) =>
    [...RequestForPaymentQueryKeys.all, "voucher-sources", voucherType, companyId, branchUnitId, filters] as const,
};

export async function fetchRequestForPaymentVoucherCandidates(params: {
  voucherType: RequestForPaymentVoucherType;
  branchUnitId?: number | null;
  partyId?: string;
  requestForPaymentId?: string;
  currentTargetId?: string;
  search?: string;
}): Promise<RequestForPaymentVoucherCandidate[]> {
  const response = await requestForPaymentControllerFindVoucherSourceCandidatesV1({
    voucherType: params.voucherType,
    ...(params.branchUnitId ? { branchUnitId: params.branchUnitId } : {}),
    ...(params.partyId ? { partyId: params.partyId } : {}),
    ...(params.requestForPaymentId ? { requestForPaymentId: params.requestForPaymentId } : {}),
    ...(params.currentTargetId ? { currentTargetId: params.currentTargetId } : {}),
    ...(params.search ? { search: params.search } : {}),
    limit: 100,
  });
  return response.records;
}
