"use client";

import {
  paymentAndCheckReleaseControllerFindAllV1,
  paymentAndCheckReleaseControllerSetStatusV1,
} from "@gr8books/frontend/shared/generated/api/payment-and-check-release/payment-and-check-release";
import type {
  PaymentAndCheckReleaseControllerFindAllV1Params,
  PaymentAndCheckReleaseListResponseDto,
  SetPaymentAndCheckReleaseStatusDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export const PaymentAndCheckReleaseQueryKeys = {
  all: ["payment-and-check-release"] as const,
  list: (companyId: number | null, branchUnitId: number | null) => [...PaymentAndCheckReleaseQueryKeys.all, "list", companyId, branchUnitId] as const,
};

/** Loads every check of the active branch (the list filters, sorts and pages on the client). */
export async function fetchAllPaymentAndCheckReleaseRecords(params: Pick<PaymentAndCheckReleaseControllerFindAllV1Params, "branchUnitId">) {
  const records: PaymentAndCheckReleaseListResponseDto["records"] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await paymentAndCheckReleaseControllerFindAllV1({ ...params, page, limit: 200 });
    records.push(...result.records);
    totalPages = result.pagination.totalPages;
    page += 1;
  } while (page <= totalPages);
  return records;
}

/** Releases, clears, cancels or unreleases one check. No journal entry is created; the change is audited on the DV. */
export function setPaymentAndCheckReleaseStatus(payload: SetPaymentAndCheckReleaseStatusDto) {
  return paymentAndCheckReleaseControllerSetStatusV1(payload);
}
