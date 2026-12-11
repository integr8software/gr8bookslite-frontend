"use client";

import {
  disbursementVoucherControllerListChecksV1,
  disbursementVoucherControllerSetCheckReleaseV1,
} from "@gr8books/frontend/shared/generated/api/disbursement-voucher/disbursement-voucher";
import type { SetDisbursementVoucherCheckReleaseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export const DisbursementVoucherCheckReleaseQueryKeys = {
  checks: (dvId: string) => ["disbursement-voucher", "checks", dvId] as const,
};

export function fetchDisbursementVoucherChecks(dvId: string) {
  return disbursementVoucherControllerListChecksV1(dvId);
}

/** Records or corrects a check release. No journal entry is created; the change is audited on the DV. */
export function setDisbursementVoucherCheckRelease(dvId: string, payload: SetDisbursementVoucherCheckReleaseDto) {
  return disbursementVoucherControllerSetCheckReleaseV1(dvId, payload);
}
