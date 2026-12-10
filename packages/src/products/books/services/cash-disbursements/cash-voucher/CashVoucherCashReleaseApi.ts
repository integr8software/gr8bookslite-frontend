"use client";

import { cashVoucherControllerGetCashReleaseV1, cashVoucherControllerSetCashReleaseV1 } from "@gr8books/frontend/shared/generated/api/cash-voucher/cash-voucher";
import type { SetCashVoucherCashReleaseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export const CashVoucherCashReleaseQueryKeys = {
  cashRelease: (cvId: string) => ["cash-voucher", "cash-release", cvId] as const,
};

export function fetchCashVoucherCashRelease(cvId: string) {
  return cashVoucherControllerGetCashReleaseV1(cvId);
}

/** Records, corrects or undoes the cash release of a posted Cash Voucher. No journal entry is created; the change is audited on the CV. */
export function setCashVoucherCashRelease(cvId: string, payload: SetCashVoucherCashReleaseDto) {
  return cashVoucherControllerSetCashReleaseV1(cvId, payload);
}
